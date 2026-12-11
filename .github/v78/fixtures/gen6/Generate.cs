// Run in a .NET 10 console project referencing pinned PKHeX.Core.
// Synthetic data only. PKHeX writes and independently reopens the party and checksums.
using System.IO.Compression;
using System.Text.Json;
using System.Buffers.Binary;
using PKHeX.Core;

var fixtures = args[0];
foreach (var version in new[] { GameVersion.X, GameVersion.Y, GameVersion.OR, GameVersion.AS })
{
    SAV6 save = version is GameVersion.X or GameVersion.Y ? new SAV6XY() : new SAV6AO();
    save.Version = version;
    save.ID32 = 0x0BBA075B;
    save.Language = 2;
    save.OT = "Oracle";
    save.Badges = 0x13;
    save.TimeStampCurrent = 0x23456789;
    save.TimeStampPrevious = 0x12345678;
    var party = new List<PKM>();
    // Deliberately share a PID but use different ECs to exercise stable identity.
    var species = version is GameVersion.X or GameVersion.Y ? new ushort[] { 678, 658 } : [479, 260];
    for (int i = 0; i < 2; i++)
    {
        var mon = new PK6
        {
            Species = species[i], Form = (byte)(i == 0 ? 1 : 0),
            PID = save.ID32 ^ 2, EncryptionConstant = (uint)(0x234660AB + 0x7E000 * i),
            Language = 2, Version = version, ID32 = save.ID32, OriginalTrainerName = save.OT,
            OriginalTrainerFriendship = 85, Nature = Nature.Jolly,
            IV_HP = 19, IV_ATK = 31, IV_DEF = 17, IV_SPE = 25, IV_SPA = 14, IV_SPD = 20,
            EV_HP = 4, EV_ATK = 80, EV_DEF = 20, EV_SPE = 60, EV_SPA = 20, EV_SPD = 20,
            HeldItem = 234, Move1 = 85, Move1_PP = 9, Move1_PPUps = 2,
            Move2 = 216, Move2_PP = 7, Move2_PPUps = 1,
        };
        mon.RefreshAbility(i == 0 ? 0 : 2);
        mon.CurrentLevel = (byte)(32 + i);
        mon.ResetPartyStats();
        mon.Stat_HPCurrent -= 11;
        mon.RefreshChecksum();
        party.Add(mon);
    }
    save.PartyData = party;
    var data = save.Write().ToArray();
    var footer = data.AsSpan(data.Length - 0x200);
    // Blank PKHeX save construction does not initialize marker/descriptors.
    // Use the reference's actual per-layout metadata, keeping its written CRCs.
    BinaryPrimitives.WriteUInt32LittleEndian(footer[16..], 0x42454546);
    foreach (var block in save.AllBlocks)
    {
        var descriptor = footer[(20 + (int)block.ID * 8)..];
        BinaryPrimitives.WriteInt32LittleEndian(descriptor, block.Length);
        BinaryPrimitives.WriteUInt16LittleEndian(descriptor[4..], (ushort)block.ID);
    }
    var reopened = SaveUtil.GetSaveFile(data) as SAV6;
    if (reopened is null || reopened.Version != version || !reopened.ChecksumsValid ||
        reopened.PartyCount != 2 || reopened.PartyData.Any(mon => !mon.Valid))
        throw new InvalidOperationException("PKHeX could not validate its synthetic fixture.");
    var basename = Path.Combine(fixtures, version.ToString().ToLowerInvariant());
    using (var file = File.Create(basename + ".main.gz"))
    using (var gzip = new GZipStream(file, CompressionLevel.SmallestSize))
        gzip.Write(data);
    var expected = new
    {
        edition = (int)reopened.Version, reopened.ID32, reopened.Badges, reopened.PartyCount,
        pokemon = reopened.PartyData.Cast<PK6>().Select(mon => new
        {
            species = mon.Species, form = mon.Form, pid = mon.PID, encryptionConstant = mon.EncryptionConstant,
            egg = mon.IsEgg, level = mon.Stat_Level, currentHP = mon.Stat_HPCurrent,
            stats = new[] { mon.Stat_HPMax, mon.Stat_ATK, mon.Stat_DEF, mon.Stat_SPE, mon.Stat_SPA, mon.Stat_SPD },
            ivs = new[] { mon.IV_HP, mon.IV_ATK, mon.IV_DEF, mon.IV_SPE, mon.IV_SPA, mon.IV_SPD }, evs = new[] { mon.EV_HP, mon.EV_ATK, mon.EV_DEF, mon.EV_SPE, mon.EV_SPA, mon.EV_SPD }, nature = (int)mon.Nature, shiny = mon.IsShiny,
            itemId = mon.HeldItem, abilityId = mon.Ability, abilitySlot = mon.AbilityNumber,
            moveIds = mon.Moves, pp = new[] { mon.Move1_PP, mon.Move2_PP, mon.Move3_PP, mon.Move4_PP },
            ppUps = new[] { mon.Move1_PPUps, mon.Move2_PPUps, mon.Move3_PPUps, mon.Move4_PPUps },
        })
    };
    File.WriteAllText(basename + ".json", JsonSerializer.Serialize(expected,new JsonSerializerOptions {WriteIndented = true}) + "\n");
}
