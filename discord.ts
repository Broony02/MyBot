import { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  TextChannel, 
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits
} from 'discord.js';
import { storage } from './storage';

// Custom App Emoji IDs
const CUSTOM_EMOJIS = {
  training: '1460308671442583583',
  boxes: '1460311985567694943'
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

let isReady = false;

const EGG_GROUPS = [
  'Monster', 'Bug', 'Flying', 'Plant', 'Field', 'Fairy', 'Humanoid', 
  'Mineral', 'Chaos', 'Dragon', 'Water A', 'Water B', 'Water C', 
  'Genderless', 'Ditto', 'Cannot Breed'
];

// PokeMMO HM Location Data - Source: pokemmohub.com & PokeMMO Wiki
const HM_DATA: Record<string, { name: string; locations: { region: string; location: string; requirements: string; badge?: string }[] }[]> = {
  kanto: [
    { name: 'HM01 Cut', locations: [{ region: 'Kanto', location: 'S.S. Anne Captain\'s Cabin, Vermilion City', requirements: 'Defeat first 2 gyms + S.S. Ticket from Bill', badge: 'Cascade Badge' }] },
    { name: 'HM02 Fly', locations: [{ region: 'Kanto', location: 'Route 16 - House in northwest area', requirements: 'Defeat first 3 gyms + HM Cut to access', badge: 'Thunder Badge' }] },
    { name: 'HM03 Surf', locations: [{ region: 'Kanto', location: 'Safari Zone Area 3, Secret House', requirements: 'Defeat first 5 gyms', badge: 'Soul Badge' }] },
    { name: 'HM04 Strength', locations: [{ region: 'Kanto', location: 'Safari Zone Warden, Fuchsia City', requirements: 'Find Gold Teeth in Safari Zone', badge: 'Rainbow Badge' }] },
    { name: 'HM05 Flash', locations: [{ region: 'Kanto', location: 'Route 2 - Prof Oak\'s Aide', requirements: 'Register 10 Pokemon in Pokedex' }] }
  ],
  johto: [
    { name: 'HM01 Cut', locations: [{ region: 'Johto', location: 'Ilex Forest - After Farfetch\'d puzzle', requirements: 'Complete Farfetch\'d puzzle' }] },
    { name: 'HM02 Fly', locations: [{ region: 'Johto', location: 'Route 39 - Man in pink shirt', requirements: 'Violet City Badge to use', badge: 'Zephyr Badge' }] },
    { name: 'HM03 Surf', locations: [{ region: 'Johto', location: 'Ecruteak Dance Theater', requirements: 'Story progression' }] },
    { name: 'HM04 Strength', locations: [{ region: 'Johto', location: 'Route 42 - Man near Mt. Mortar', requirements: 'Story progression' }] },
    { name: 'HM05 Flash', locations: [{ region: 'Johto', location: 'Sprout Tower - Elder Li', requirements: 'Defeat Elder Li' }] },
    { name: 'HM06 Whirlpool', locations: [{ region: 'Johto', location: 'Team Rocket HQ, Mahogany Basement', requirements: 'Lake of Rage event complete' }] },
    { name: 'HM07 Waterfall', locations: [{ region: 'Johto', location: 'Ice Path', requirements: 'Story progression' }] },
    { name: 'HM08 Rock Climb', locations: [{ region: 'Johto', location: 'Victory Road 3F', requirements: 'Before Elite Four' }] }
  ],
  hoenn: [
    { name: 'HM01 Cut', locations: [{ region: 'Hoenn', location: 'Rustboro City - Cutter\'s House', requirements: 'Defeat Roxanne', badge: 'Stone Badge' }] },
    { name: 'HM02 Fly', locations: [{ region: 'Hoenn', location: 'Route 119 - Girl in house', requirements: 'Story progression' }] },
    { name: 'HM03 Surf', locations: [{ region: 'Hoenn', location: 'Petalburg City - Wally\'s Father', requirements: 'Defeat Norman', badge: 'Balance Badge' }] },
    { name: 'HM04 Strength', locations: [{ region: 'Hoenn', location: 'Rusturf Tunnel - Wanda\'s Boyfriend', requirements: 'Clear tunnel event', badge: 'Heat Badge' }] },
    { name: 'HM05 Flash', locations: [{ region: 'Hoenn', location: 'Granite Cave - Hiker near entrance', requirements: 'Story progression' }] },
    { name: 'HM06 Rock Smash', locations: [{ region: 'Hoenn', location: 'Mauville City - House west of Gym', requirements: 'Story progression' }] },
    { name: 'HM07 Waterfall', locations: [{ region: 'Hoenn', location: 'Cave of Origin', requirements: 'Late game story' }] },
    { name: 'HM08 Dive', locations: [{ region: 'Hoenn', location: 'Mossdeep City - Steven\'s House', requirements: 'Defeat Mossdeep Gym' }] }
  ],
  sinnoh: [
    { name: 'HM01 Cut', locations: [{ region: 'Sinnoh', location: 'Eterna City - Cynthia after Galactic Building', requirements: 'Defeat Team Galactic', badge: 'Forest Badge' }] },
    { name: 'HM02 Fly', locations: [{ region: 'Sinnoh', location: 'Route 213 - Item ball', requirements: 'Story progression' }] },
    { name: 'HM03 Surf', locations: [{ region: 'Sinnoh', location: 'Celestic Town - Cynthia\'s Grandmother', requirements: 'Deliver Old Charm', badge: 'Fen Badge' }] },
    { name: 'HM04 Strength', locations: [{ region: 'Sinnoh', location: 'Iron Island - Riley', requirements: 'Access Iron Island', badge: 'Mine Badge' }] },
    { name: 'HM05 Defog', locations: [{ region: 'Sinnoh', location: 'Solaceon Ruins - Item ball', requirements: 'Story progression' }] },
    { name: 'HM06 Rock Smash', locations: [{ region: 'Sinnoh', location: 'Oreburgh Gate - Hiker', requirements: 'Story progression' }] },
    { name: 'HM07 Waterfall', locations: [{ region: 'Sinnoh', location: 'Sunyshore City - Jasmine on beach', requirements: 'Story progression' }] },
    { name: 'HM08 Rock Climb', locations: [{ region: 'Sinnoh', location: 'Route 217 - Item ball in blizzard', requirements: 'Story progression' }] }
  ],
  unova: [
    { name: 'HM01 Cut', locations: [{ region: 'Unova', location: 'Striaton City - Fennel after Dreamyard', requirements: 'Defeat Striaton Gym' }] },
    { name: 'HM02 Fly', locations: [{ region: 'Unova', location: 'Driftveil City - Bianca', requirements: 'Defeat Driftveil Gym' }] },
    { name: 'HM03 Surf', locations: [{ region: 'Unova', location: 'Twist Mountain - Alder', requirements: 'Defeat Cheren' }] },
    { name: 'HM04 Strength', locations: [{ region: 'Unova', location: 'Nimbasa City - NW building of Pokemon Center', requirements: 'Story progression' }] },
    { name: 'HM05 Waterfall', locations: [{ region: 'Unova', location: 'Route 18 - Item ball', requirements: 'Story progression' }] },
    { name: 'HM06 Dive', locations: [{ region: 'Unova', location: 'Undella Town - House on east side', requirements: 'Story progression' }] }
  ]
};

// PokeMMO EV/EXP Training Locations - Source: PokeMMO Wiki & pokemmohub.com
const TRAINING_DATA: Record<string, { stat: string; emoji: string; customEmoji?: string; locations: { name: string; pokemon: string; evs: number; region: string; notes?: string }[] }> = {
  hp: {
    stat: 'HP',
    emoji: '❤️',
    locations: [
      { name: 'Underwater (Dive)', pokemon: '5x Lanturn', evs: 10, region: 'Hoenn', notes: 'BEST - 100% HP yield' },
      { name: 'Route 114 (Surf)', pokemon: '5x Marill', evs: 10, region: 'Hoenn', notes: '100% HP yield' },
      { name: 'Cerulean Cave', pokemon: '5x Wobbuffet/Lickitung', evs: 10, region: 'Kanto', notes: '100% HP yield' },
      { name: 'Route 14 (Grass)', pokemon: '5x Nidorina', evs: 10, region: 'Kanto', notes: 'Cut HM needed' },
      { name: 'Desert Underpass', pokemon: '5x Loudred', evs: 10, region: 'Hoenn', notes: '100% HP yield' },
      { name: 'Victory Road', pokemon: '5x Hariyama', evs: 10, region: 'Hoenn', notes: '100% HP yield' },
      { name: 'Route 230 (Surf)', pokemon: '5x Sealeo', evs: 10, region: 'Sinnoh', notes: '100% HP yield' },
      { name: 'Icirrus City (Pond Surf)', pokemon: '5x Stunfisk', evs: 10, region: 'Unova', notes: '100% HP yield' },
      { name: 'Route 10 (Dark Grass)', pokemon: '5x Amoonguss', evs: 10, region: 'Unova', notes: '100% HP yield' }
    ]
  },
  attack: {
    stat: 'Attack',
    emoji: '⚔️',
    locations: [
      { name: 'Route 15 (Grass)', pokemon: '5x Nidorino', evs: 10, region: 'Kanto', notes: 'BEST - 100% Atk yield' },
      { name: 'Victory Road', pokemon: '5x Rhydon', evs: 10, region: 'Sinnoh', notes: '100% Atk yield' },
      { name: 'Route 211 (Grass)', pokemon: '5x Machoke', evs: 10, region: 'Sinnoh', notes: '100% Atk yield' },
      { name: 'Celestic Town (Left)', pokemon: '5x Machoke', evs: 10, region: 'Sinnoh', notes: '100% Atk yield' },
      { name: 'Route 10 (Grass)', pokemon: '5x Bouffalant', evs: 10, region: 'Unova', notes: '100% Atk yield' },
      { name: 'Route 12 (Dark Grass)', pokemon: '5x Tranquill', evs: 10, region: 'Unova', notes: '100% Atk yield' },
      { name: 'Route 23 (Grass)', pokemon: '5x Primeape/Arbok', evs: 10, region: 'Kanto', notes: '100% Atk yield' },
      { name: 'Seafoam Islands (Cave)', pokemon: '5x Kingler', evs: 10, region: 'Kanto', notes: '100% Atk yield' },
      { name: 'Mt. Ember (Cave)', pokemon: '5x Machoke', evs: 10, region: 'Sevii Islands', notes: '100% Atk yield' },
      { name: 'Sky Pillar (Cave)', pokemon: '5x Ariados/Banette', evs: 10, region: 'Hoenn', notes: '100% Atk yield' }
    ]
  },
  defense: {
    stat: 'Defense',
    emoji: '🛡️',
    locations: [
      { name: 'Pattern Bush (Grass)', pokemon: '5x Metapod/Kakuna', evs: 10, region: 'Sevii Islands', notes: 'BEST - 100% Def yield' },
      { name: 'Undella Bay (Surf)', pokemon: '5x Pelipper', evs: 10, region: 'Unova', notes: 'Use Discharge' },
      { name: 'Victory Road', pokemon: '5x Sandslash/Marowak', evs: 10, region: 'Kanto', notes: '100% Def yield' },
      { name: 'Cape Brink (Grass)', pokemon: '5x Slowbro', evs: 10, region: 'Sevii Islands', notes: '100% Def yield' },
      { name: 'Mt. Ember (Cave)', pokemon: '5x Magcargo', evs: 10, region: 'Sevii Islands', notes: '100% Def yield' },
      { name: 'Sevault Canyon (Grass)', pokemon: '5x Marowak', evs: 10, region: 'Sevii Islands', notes: '100% Def yield' },
      { name: 'Ever Grande (Surf)', pokemon: '5x Pelipper', evs: 10, region: 'Hoenn', notes: '100% Def yield' },
      { name: 'Route 222 (Surf)', pokemon: '5x Pelipper', evs: 10, region: 'Sinnoh', notes: '100% Def yield' }
    ]
  },
  spatk: {
    stat: 'Sp. Attack',
    emoji: '✨',
    locations: [
      { name: 'Route 43 (Grass)', pokemon: '5x Flaaffy/Girafarig', evs: 10, region: 'Johto', notes: 'BEST - 100% SpAtk yield' },
      { name: 'Cape Brink (Surf)', pokemon: '5x Golduck', evs: 10, region: 'Sevii Islands', notes: '100% SpAtk yield' },
      { name: 'Bond Bridge (Grass)', pokemon: '5x Gloom', evs: 10, region: 'Sevii Islands', notes: '100% SpAtk yield' },
      { name: 'Fortree City (Grass)', pokemon: '5x Gloom', evs: 10, region: 'Hoenn', notes: 'Near Pokemon Center' }
    ]
  },
  spdef: {
    stat: 'Sp. Defense',
    emoji: '💫',
    locations: [
      { name: 'Trainer Tower (Surf)', pokemon: '5x Tentacruel', evs: 10, region: 'Sevii Islands', notes: 'BEST - 100% SpDef' },
      { name: 'Route 26 (Surf)', pokemon: '5x Tentacruel', evs: 10, region: 'Johto', notes: '100% SpDef yield' },
      { name: 'Battle Frontier (Surf)', pokemon: '5x Tentacruel', evs: 10, region: 'Hoenn', notes: '~6,000 XP too!' },
      { name: 'Route 223 (Surf)', pokemon: '5x Tentacruel', evs: 10, region: 'Sinnoh', notes: '100% SpDef yield' },
      { name: 'Route 20 (Surf)', pokemon: '5x Tentacruel', evs: 10, region: 'Kanto', notes: '100% SpDef yield' },
      { name: 'Berry Forest (Grass)', pokemon: '5x Hypno', evs: 10, region: 'Sevii Islands', notes: '100% SpDef yield' }
    ]
  },
  speed: {
    stat: 'Speed',
    emoji: '💨',
    locations: [
      { name: 'Route 121 (Grass)', pokemon: '5x Linoone', evs: 10, region: 'Hoenn', notes: 'BEST - 100% Speed yield' },
      { name: 'Ice Path', pokemon: '5x Golbat', evs: 10, region: 'Johto', notes: '100% Speed yield' },
      { name: 'Route 1 (Surf)', pokemon: '5x Basculin', evs: 10, region: 'Unova', notes: '100% Speed yield' },
      { name: 'Mt. Mortar (Cave)', pokemon: '5x Golbat', evs: 10, region: 'Johto', notes: '100% Speed yield' },
      { name: 'Sky Pillar (Cave)', pokemon: '5x Golbat', evs: 10, region: 'Hoenn', notes: '100% Speed yield' }
    ]
  },
  exp: {
    stat: 'EXP & Leveling',
    emoji: '📈',
    customEmoji: 'expgain',
    locations: [
      { name: 'Battle Frontier (Surf)', pokemon: '5x Tentacruel Lv46-48', evs: 0, region: 'Hoenn', notes: 'BEST - ~6,000 XP/horde' },
      { name: 'Route 12 (Grass)', pokemon: '5x Rapidash Lv46-47', evs: 0, region: 'Unova', notes: 'High XP, easy access' },
      { name: 'Giant Chasm (Dark Grass)', pokemon: '5x Piloswine', evs: 0, region: 'Unova', notes: '~3,500 XP/horde' },
      { name: 'Victory Road', pokemon: '5x Sandslash/Marowak', evs: 0, region: 'Kanto', notes: '~5,000 XP/horde' },
      { name: 'Victory Road', pokemon: '5x Rhydon', evs: 0, region: 'Sinnoh', notes: 'High XP + Atk EVs' },
      { name: 'Trainer Tower (Surf)', pokemon: '5x Tentacruel', evs: 0, region: 'Sevii Islands', notes: 'High XP + SpDef EVs' }
    ]
  }
};

// Phenomenon data for Unova
const PHENOMENON_DATA: Record<string, { type: string; locations: { name: string; pokemon: string[] }[] }> = {
  grass: {
    type: 'Shaking Grass',
    locations: [
      { name: 'Route 1', pokemon: ['Audino'] },
      { name: 'Route 2', pokemon: ['Audino'] },
      { name: 'Route 3', pokemon: ['Audino', 'Sawk', 'Throh'] },
      { name: 'Pinwheel Forest (Inner)', pokemon: ['Audino', 'Pansage', 'Pansear', 'Panpour'] },
      { name: 'Pinwheel Forest (Outer)', pokemon: ['Audino', 'Venipede', 'Sewaddle'] },
      { name: 'Route 5', pokemon: ['Audino', 'Emolga', 'Minccino'] },
      { name: 'Route 6', pokemon: ['Audino', 'Emolga', 'Deerling'] },
      { name: 'Route 7', pokemon: ['Audino', 'Emolga', 'Zebstrika'] },
      { name: 'Route 9', pokemon: ['Audino', 'Emolga', 'Dunsparce'] },
      { name: 'Route 10', pokemon: ['Audino', 'Emolga', 'Sawk', 'Throh'] },
      { name: 'Route 12', pokemon: ['Audino', 'Emolga', 'Heracross', 'Pinsir'] },
      { name: 'Route 13', pokemon: ['Audino', 'Emolga', 'Tangela'] },
      { name: 'Route 14', pokemon: ['Audino', 'Emolga', 'Tropius', 'Shuckle'] },
      { name: 'Route 15', pokemon: ['Audino', 'Emolga'] },
      { name: 'Route 16', pokemon: ['Audino', 'Emolga', 'Lickitung'] },
      { name: 'Route 18', pokemon: ['Audino', 'Emolga', 'Scraggy'] },
      { name: 'Lostlorn Forest', pokemon: ['Audino', 'Emolga', 'Pansage', 'Pansear', 'Panpour'] },
      { name: 'Giant Chasm', pokemon: ['Audino', 'Clefairy', 'Piloswine', 'Delibird', 'Sneasel'] },
      { name: 'Abundant Shrine', pokemon: ['Audino', 'Emolga', 'Vulpix', 'Bronzor'] },
      { name: 'Victory Road (Unova)', pokemon: ['Audino', 'Emolga', 'Excadrill'] }
    ]
  },
  water: {
    type: 'Rippling Water',
    locations: [
      { name: 'Route 3 (Water)', pokemon: ['Basculin', 'Red-Striped'] },
      { name: 'Route 6 (Water)', pokemon: ['Basculin', 'Blue-Striped'] },
      { name: 'Route 11 (Water)', pokemon: ['Basculin', 'Buizel'] },
      { name: 'Route 13 (Water)', pokemon: ['Staryu', 'Basculin'] },
      { name: 'Route 14 (Water)', pokemon: ['Buizel', 'Basculin'] },
      { name: 'Driftveil City', pokemon: ['Basculin', 'Jellicent'] },
      { name: 'Undella Bay', pokemon: ['Wailord', 'Wailmer', 'Mantine', 'Mantyke'] },
      { name: 'Village Bridge', pokemon: ['Basculin', 'Lapras'] },
      { name: 'Striaton City', pokemon: ['Basculin'] },
      { name: 'Wellspring Cave', pokemon: ['Basculin'] },
      { name: 'Twist Mountain', pokemon: ['Basculin'] }
    ]
  },
  dust: {
    type: 'Dust Cloud',
    locations: [
      { name: 'Wellspring Cave', pokemon: ['Excadrill', 'Onix', 'Drilbur'] },
      { name: 'Relic Castle', pokemon: ['Excadrill', 'Onix'] },
      { name: 'Relic Passage', pokemon: ['Excadrill', 'Onix', 'Drilbur'] },
      { name: 'Mistralton Cave', pokemon: ['Excadrill', 'Onix', 'Drilbur'] },
      { name: 'Chargestone Cave', pokemon: ['Excadrill', 'Ferroseed', 'Tynamo'] },
      { name: 'Twist Mountain', pokemon: ['Excadrill', 'Onix', 'Steelix'] },
      { name: 'Victory Road (Unova)', pokemon: ['Excadrill'] },
      { name: 'Giant Chasm Cave', pokemon: ['Excadrill', 'Clefairy'] },
      { name: 'Challenger\'s Cave', pokemon: ['Excadrill'] }
    ]
  },
  bridge: {
    type: 'Bridge Shadow',
    locations: [
      { name: 'Driftveil Drawbridge', pokemon: ['Ducklett'] },
      { name: 'Marvelous Bridge', pokemon: ['Swanna', 'Ducklett'] },
      { name: 'Village Bridge', pokemon: ['Ducklett'] },
      { name: 'Tubeline Bridge', pokemon: ['Ducklett'] }
    ]
  }
};

async function getPokemonSprite(pokemonName: string, animated: boolean = true): Promise<string | null> {
  try {
    const name = pokemonName.toLowerCase().trim().replace(/\s+/g, '-');
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (response.ok) {
      const data = await response.json();
      
      if (animated) {
        // Try animated sprite from showdown
        const animatedUrl = data.sprites?.versions?.['generation-v']?.['black-white']?.animated?.front_default;
        if (animatedUrl) return animatedUrl;
        
        // Fallback to showdown animated sprites
        const showdownUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${data.id}.gif`;
        return showdownUrl;
      }
      
      return data.sprites?.other?.['official-artwork']?.front_default || 
             data.sprites?.front_default || null;
    }
  } catch (err) {
    console.log(`Could not fetch sprite for ${pokemonName}`);
  }
  return null;
}

async function getPokemonId(pokemonName: string): Promise<number | null> {
  try {
    const name = pokemonName.toLowerCase().trim().replace(/\s+/g, '-');
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (response.ok) {
      const data = await response.json();
      return data.id;
    }
  } catch (err) {}
  return null;
}

function isEggGroup(name: string): boolean {
  return EGG_GROUPS.some(eg => eg.toLowerCase() === name.toLowerCase().trim());
}

function formatTimeRemaining(endsAt: Date): string {
  const now = new Date();
  const diff = endsAt.getTime() - now.getTime();
  
  if (diff <= 0) return 'Ended';
  
  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const seconds = Math.floor((diff % 60000) / 1000);
  
  if (hours > 0) {
    return `${hours}H ${minutes}M remaining`;
  } else if (minutes > 0) {
    return `${minutes}M ${seconds}S remaining`;
  }
  return `${seconds}S remaining`;
}

export async function initDiscordBot() {
  if (!process.env.DISCORD_BOT_TOKEN) {
    console.log('DISCORD_BOT_TOKEN not set, Discord integration disabled');
    return;
  }

  try {
    await client.login(process.env.DISCORD_BOT_TOKEN);
    console.log('Discord bot logged in successfully');
  } catch (err) {
    console.error('Failed to login Discord bot:', err);
  }
}

client.once('ready', async () => {
  console.log(`Discord bot ready! Logged in as ${client.user?.tag}`);
  isReady = true;

  const guilds = Array.from(client.guilds.cache.values());
  for (const guild of guilds) {
    console.log(`Bot is in guild: ${guild.name}`);
  }
  
  // Register slash commands
  await registerSlashCommands();
  
  // Start timer update loop
  setInterval(() => updateActiveCalloutTimers(), 30000);
});

// Register slash commands
async function registerSlashCommands() {
  const commands = [
    new SlashCommandBuilder()
      .setName('setupbot')
      .setDescription('Setup all bot dashboards in their respective channels')
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder()
      .setName('clear')
      .setDescription('Clear a specified number of messages from the channel')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addIntegerOption(option =>
        option.setName('amount')
          .setDescription('Number of messages to delete (1-100)')
          .setRequired(true)
          .setMinValue(1)
          .setMaxValue(100)
      ),
    new SlashCommandBuilder()
      .setName('resumetrade')
      .setDescription('Resume a reported trade after moderation review')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addIntegerOption(option =>
        option.setName('tradeid')
          .setDescription('The trade ID to resume')
          .setRequired(true)
      )
  ];

  try {
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN!);
    
    for (const guild of client.guilds.cache.values()) {
      await rest.put(
        Routes.applicationGuildCommands(client.user!.id, guild.id),
        { body: commands.map(c => c.toJSON()) }
      );
      console.log(`Slash commands registered for guild: ${guild.name}`);
    }
  } catch (error) {
    console.error('Failed to register slash commands:', error);
  }
}

// Handle slash commands
client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'setupbot') {
      await handleSetupBot(interaction);
    } else if (interaction.commandName === 'clear') {
      await handleClear(interaction);
    } else if (interaction.commandName === 'resumetrade') {
      await handleResumeTrade(interaction);
    }
  }
});

async function handleResumeTrade(interaction: any) {
  const tradeId = interaction.options.getInteger('tradeid');
  
  try {
    const member = interaction.member;
    const roles = member.roles.cache;
    const hasPermission = roles.some((r: any) => 
      ['Service Helper', 'Service Master', 'Moderator'].includes(r.name)
    );

    if (!hasPermission) {
      await interaction.reply({ 
        content: '❌ You need Service Helper, Service Master, or Moderator role to use this command.', 
        ephemeral: true 
      });
      return;
    }

    const trade = await storage.getBoxTrade(tradeId);
    
    if (!trade) {
      await interaction.reply({ content: `❌ Trade #${tradeId} not found.`, ephemeral: true });
      return;
    }

    if (trade.status !== 'awaiting_moderation') {
      await interaction.reply({ 
        content: `❌ Trade #${tradeId} is not awaiting moderation. Current status: ${trade.status}`, 
        ephemeral: true 
      });
      return;
    }

    await storage.updateBoxTrade(tradeId, { 
      status: 'resumed',
      moderatorId: interaction.user.id
    });

    await updateTradeEmbed(tradeId, interaction.guild);

    // Update service-flags message to show resolved
    if (trade.flagMessageId && trade.flagChannelId) {
      try {
        const flagChannel = await interaction.guild.channels.fetch(trade.flagChannelId);
        if (flagChannel && 'messages' in flagChannel) {
          const flagMessage = await (flagChannel as TextChannel).messages.fetch(trade.flagMessageId);
          if (flagMessage) {
            const sprite = await getPokemonSprite(trade.pokemonName);
            
            const resolvedEmbed = new EmbedBuilder()
              .setColor(0x2ECC71)
              .setTitle(`✅ Trade Report #${tradeId} - RESOLVED`)
              .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
              .setDescription(
                '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                `**Pokemon:** ${trade.displayName}\n` +
                `**Quantity:** ${trade.requestedBoxes} boxes\n` +
                `**Price:** ${trade.pricePerBox.toLocaleString()}/box\n` +
                `**Total:** ${(trade.requestedBoxes * trade.pricePerBox).toLocaleString()}\n` +
                '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                `**Seller:** <@${trade.sellerId}> (${trade.sellerIgn})\n` +
                `**Buyer:** <@${trade.buyerId}> (${trade.buyerIgn})\n` +
                '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                `**Resolved By:** <@${interaction.user.id}>\n` +
                `**Status:** ✅ RESOLVED`
              )
              .setFooter({ text: `Trade ID: ${tradeId} • Resolved at ${new Date().toLocaleString()}` })
              .setTimestamp();

            await flagMessage.edit({ embeds: [resolvedEmbed], components: [] });
          }
        }
      } catch (err) {
        console.error('Failed to update flag message:', err);
      }
    }

    try {
      const channel = await interaction.guild.channels.fetch(trade.tradeChannelId);
      if (channel && 'send' in channel) {
        await (channel as TextChannel).send(
          `✅ **Trade Resumed by Moderator**\n\n` +
          `<@${interaction.user.id}> has reviewed and resumed this trade.\n\n` +
          `> Both parties may now complete the trade. Note: Cancellation is disabled after moderation resume.`
        );
      }
    } catch (err) {
      console.error('Failed to send resume message:', err);
    }

    await interaction.reply({ 
      content: `✅ Trade #${tradeId} has been resumed. Both parties have been notified.`, 
      ephemeral: true 
    });
  } catch (error) {
    console.error('Resume trade error:', error);
    await interaction.reply({ content: '❌ Error resuming trade.', ephemeral: true });
  }
}

async function handleSetupBot(interaction: any) {
  await interaction.deferReply({ ephemeral: true });
  
  try {
    const guild = interaction.guild;
    if (!guild) {
      await interaction.editReply({ content: '❌ This command can only be used in a server.' });
      return;
    }

    await interaction.editReply({ content: '⏳ Setting up dashboards...' });

    await setupCalloutDashboard(guild);
    await setupServicesDashboard(guild);
    await setupModerationDashboard(guild);
    await setupInfoDashboard(guild);

    await interaction.editReply({ 
      content: '✅ **Bot Setup Complete!**\n\n' +
        '📢 Callout Dashboard → #report-a-callout\n' +
        '🛒 Services Dashboard → #services\n' +
        '🛡️ Moderation Panel → #call-outs-moderation\n' +
        '📚 Info Dashboard → #dashboard\n\n' +
        '*Make sure these channels exist!*'
    });
  } catch (error) {
    console.error('Setup error:', error);
    await interaction.editReply({ content: '❌ Error setting up dashboards. Check channel names.' });
  }
}

async function handleClear(interaction: any) {
  const amount = interaction.options.getInteger('amount');
  
  try {
    const channel = interaction.channel;
    if (!channel || !channel.isTextBased()) {
      await interaction.reply({ content: '❌ Cannot clear messages in this channel.', ephemeral: true });
      return;
    }

    const deleted = await channel.bulkDelete(amount, true);
    await interaction.reply({ 
      content: `✅ Deleted **${deleted.size}** messages.`, 
      ephemeral: true 
    });
  } catch (error) {
    console.error('Clear error:', error);
    await interaction.reply({ content: '❌ Failed to delete messages. Messages older than 14 days cannot be bulk deleted.', ephemeral: true });
  }
}

async function setupCalloutDashboard(guild: any) {
  const channels = await guild.channels.fetch();
  const channel = channels.find((c: any) => c?.name === 'report-a-callout' && c?.type === ChannelType.GuildText);
  
  if (!channel) {
    console.log('Channel #report-a-callout not found');
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('👀 ***REPORT A SIGHTING***')
    .setDescription(
      'Help the community by reporting in-game discoveries!\n\n' +
      '🌊 **Swarm** - Pokemon swarm locations\n' +
      '⭐ **Alpha** - Alpha Pokemon sightings\n' +
      '✨ **Phenomenon** - Rustling grass/water spots\n\n' +
      '> *Reports are reviewed before publishing.*'
    )
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/25.gif')
    .setFooter({ text: 'PókeStop#2899 • Unofficial PokeMMO Community' })
    .setTimestamp();

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('callout_select')
    .setPlaceholder('📝 Select a callout type...')
    .addOptions(
      { label: 'Report a Swarm', description: 'Pokemon swarm location', value: 'report_swarm', emoji: '🌊' },
      { label: 'Report an Alpha', description: 'Alpha Pokemon sighting', value: 'report_alpha', emoji: '⭐' },
      { label: 'Report a Phenomenon', description: 'Phenomenon spot', value: 'report_pheno', emoji: '✨' }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  const messages = await channel.messages.fetch({ limit: 50 });
  const existingDashboard = messages.find((m: any) => 
    m.author.id === client.user?.id && m.embeds[0]?.title?.includes('REPORT A SIGHTING')
  );
  
  if (existingDashboard) {
    await existingDashboard.edit({ embeds: [embed], components: [row] });
    console.log('Callout dashboard updated in #report-a-callout');
  } else {
    await channel.send({ embeds: [embed], components: [row] });
    console.log('Callout dashboard created in #report-a-callout');
  }
}

async function setupServicesDashboard(guild: any) {
  const channels = await guild.channels.fetch();
  const channel = channels.find((c: any) => c?.name === 'services' && c?.type === ChannelType.GuildText);
  
  if (!channel) {
    console.log('Channel #services not found');
    return;
  }

  // Use custom boxes emoji
  const boxesEmoji = { id: CUSTOM_EMOJIS.boxes, name: 'boxes' };

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('💲 ***SERVICES & TRADING***')
    .setDescription(
      'Sell and trade with our Community!\n\n' +
      '<:boxes:' + CUSTOM_EMOJIS.boxes + '> **Boxes** - Buy/Sell Pokemon boxes\n' +
      '<:expshare:' + STAT_EMOJIS.expshare + '> **EV/Level** - Training services *(Soon)*\n' +
      '🥚 **Breeding** - Breeding services *(Soon)*\n\n' +
      '```diff\n- We are an independent, unofficial Discord community that only provides a platform for users to offer and request services. We are not responsible or liable for any losses, scams, or disputes that occur through trades or transactions.\n```'
    )
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/133.gif')
    .setFooter({ text: 'PókeStop#2899 • Unofficial PokeMMO Community' })
    .setTimestamp();

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('service_select')
    .setPlaceholder('🛒 Select a service...')
    .addOptions(
      { label: 'Sell Pokemon Boxes', description: 'List boxes for sale', value: 'sell_boxes', emoji: boxesEmoji },
      { label: 'EV & Levelling', description: 'Coming soon...', value: 'ev_service', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } },
      { label: 'Breeding Service', description: 'Coming soon...', value: 'breeding_service', emoji: { name: '🥚' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  const messages = await channel.messages.fetch({ limit: 50 });
  const existingDashboard = messages.find((m: any) => 
    m.author.id === client.user?.id && m.embeds[0]?.title?.includes('SERVICES & TRADING')
  );
  
  if (existingDashboard) {
    await existingDashboard.edit({ embeds: [embed], components: [row] });
    console.log('Services dashboard updated in #services');
  } else {
    await channel.send({ embeds: [embed], components: [row] });
    console.log('Services dashboard created in #services');
  }
}

async function setupModerationDashboard(guild: any) {
  const channels = await guild.channels.fetch();
  const channel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
  
  if (!channel) {
    console.log('Channel #call-outs-moderation not found');
    return;
  }

  await refreshModerationPanel(channel);
  console.log('Moderation dashboard setup in #call-outs-moderation');
}

async function setupInfoDashboard(guild: any) {
  const channels = await guild.channels.fetch();
  const channel = channels.find((c: any) => c?.name === 'dashboard' && c?.type === ChannelType.GuildText);
  
  if (!channel) {
    console.log('Channel #dashboard not found');
    return;
  }

  // Use custom training emoji
  const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('📖 *COMPANION DASHBOARD*')
    .setDescription(
      'Access comprehensive PokeMMO data and guides!\n\n' +
      '🔍 **Pokemon Info** - Search any Pokemon\n' +
      '<:hm:' + STAT_EMOJIS.hm + '> **HM Locations** - Find HMs in all regions\n' +
      '<:expshare:' + STAT_EMOJIS.expshare + '> **Training Spots** - Best EV & EXP locations\n' +
      '<:leppaberry:' + BERRY_EMOJIS.leppaberry + '> **Berry Helper** - Track your berry farm\n\n' +
      '> *Select an option below to get started!*'
    )
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/143.gif')
    .setFooter({ text: 'PókeStop#2899 • Unofficial PokeMMO Community' })
    .setTimestamp();

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('dashboard_select')
    .setPlaceholder('📖 Select an option...')
    .addOptions(
      { label: 'Pokemon Information', description: 'Search for Pokemon data', value: 'pokemon_info', emoji: { name: '🔍' } },
      { label: 'HM Locations', description: 'Find HMs in each region', value: 'hm_locations', emoji: { id: STAT_EMOJIS.hm, name: 'hm' } },
      { label: 'Training Locations', description: 'Best EV/EXP spots', value: 'training_spots', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } },
      { label: 'Berry Helper', description: 'Track your berry farm', value: 'berry_helper', emoji: { id: BERRY_EMOJIS.leppaberry, name: 'leppaberry' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  const messages = await channel.messages.fetch({ limit: 50 });
  const existingDashboard = messages.find((m: any) => 
    m.author.id === client.user?.id && m.embeds[0]?.title?.includes('COMPANION DASHBOARD')
  );
  
  if (existingDashboard) {
    await existingDashboard.edit({ embeds: [embed], components: [row] });
    console.log('Info dashboard updated in #dashboard');
  } else {
    await channel.send({ embeds: [embed], components: [row] });
    console.log('Info dashboard created in #dashboard');
  }
}

async function refreshModerationPanel(channel: any) {
  const activeCallouts = await storage.getActiveCallouts();
  
  const embed = new EmbedBuilder()
    .setColor(0xFF6B6B)
    .setAuthor({ name: 'MODERATION PANEL', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png' })
    .setTitle(`🛡️ Active Callouts: ${activeCallouts.length}`)
    .setDescription(
      'Select a callout to manage it.\n\n' +
      '✅ **End** - Mark as completed\n' +
      '⏰ **End Early** - Ended before timer\n' +
      '✏️ **Edit** - Modify details\n' +
      '⏱️ **Timer** - Change duration\n' +
      '🗑️ **Remove** - Delete callout'
    )
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/282.gif')
    .setFooter({ text: 'PókeStop#2899 • Auto-refreshes every 30s' })
    .setTimestamp();

  const typeEmojis: Record<string, string> = { swarm: '🌊', alpha: '⭐', pheno: '✨' };
  const typeLabels: Record<string, string> = { swarm: 'Swarm', alpha: 'Alpha', pheno: 'Phenom' };

  let options = [];
  
  if (activeCallouts.length > 0) {
    for (const callout of activeCallouts.slice(0, 25)) {
      let pokeName = callout.pokemonName || 'Unknown';
      
      // For phenos, show the pheno type instead of "Unknown"
      if (callout.type === 'pheno' && callout.location) {
        const phenoType = callout.location.split(' - ')[0];
        pokeName = phenoType || 'Unknown Pheno';
      }
      
      const typeLabel = typeLabels[callout.type] || callout.type;
      const region = callout.region || 'N/A';
      const location = callout.location || 'Unknown';
      const timerStatus = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)) : 'No Timer';
      
      options.push({
        label: `${pokeName} ${typeLabel}`,
        description: `ID:${callout.id} | ${region} | ${location} | ${timerStatus.replace('⏱️ ', '')}`,
        value: `manage_${callout.id}`,
        emoji: typeEmojis[callout.type] || '📢'
      });
    }
  } else {
    options.push({
      label: 'No Active Callouts',
      description: 'All callouts have ended or been removed',
      value: 'no_callouts',
      emoji: '📭'
    });
  }

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('mod_callout_select')
    .setPlaceholder('🎯 Select a callout to manage...')
    .addOptions(options);

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  const refreshButton = new ButtonBuilder()
    .setCustomId('refresh_mod_panel')
    .setLabel('Refresh Panel')
    .setStyle(ButtonStyle.Secondary)
    .setEmoji('🔄');

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(refreshButton);

  const messages = await channel.messages.fetch({ limit: 50 });
  const existingPanel = messages.find((m: any) => 
    m.author.id === client.user?.id && m.embeds[0]?.author?.name?.includes('MODERATION PANEL')
  );
  
  if (existingPanel) {
    await existingPanel.edit({ embeds: [embed], components: [row, row2] });
  } else {
    await channel.send({ embeds: [embed], components: [row, row2] });
  }
}

async function updateActiveCalloutTimers() {
  if (!isReady) return;
  
  try {
    const activeCallouts = await storage.getActiveCallouts();
    const guilds = Array.from(client.guilds.cache.values());
    
    for (const callout of activeCallouts) {
      if (callout.timerEndsAt && new Date(callout.timerEndsAt) <= new Date()) {
        await storage.updateCallout(callout.id, { status: 'ended' });
        
        for (const guild of guilds) {
          await updatePublicCalloutStatus(callout, guild, 'ended');
        }
      }
    }
    
    // Refresh moderation panels
    for (const guild of guilds) {
      const channels = await guild.channels.fetch();
      const modChannel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
      if (modChannel) {
        await refreshModerationPanel(modChannel);
      }
    }
  } catch (err) {
    console.error('Timer update error:', err);
  }
}

async function updatePublicCalloutStatus(callout: any, guild: any, status: string) {
  if (!callout.publicMessageId) return;

  try {
    const channels = await guild.channels.fetch();
    const channelNames: Record<string, string> = { swarm: 'swarm-callouts', alpha: 'alpha-callouts', pheno: 'phenom-callouts' };
    const channel = channels.find((c: any) => c?.name === channelNames[callout.type] && c?.type === ChannelType.GuildText);
    if (!channel) return;

    const message = await channel.messages.fetch(callout.publicMessageId);
    if (!message) return;

    const statusDisplay = status === 'ended_early' ? '🔴 ENDED EARLY' : '⏹️ ENDED';

    // SWARM TYPE - Update with new design
    if (callout.type === 'swarm') {
      const sprite = callout.pokemonName ? await getPokemonSprite(callout.pokemonName) : null;
      
      const embed = new EmbedBuilder()
        .setColor(0xE74C3C) // Red for ended
        .setAuthor({ name: '\u200b', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/red-orb.png' })
        .setTitle(`**${callout.pokemonName?.toUpperCase() || 'UNKNOWN'}**`)
        .setTimestamp();

      // 3-column header row with ended time
      embed.addFields(
        { name: '[REGION]', value: callout.region || 'Unknown', inline: true },
        { name: '[LOCATION]', value: callout.location || 'Unknown', inline: true },
        { name: '[TIME]', value: statusDisplay, inline: true }
      );

      // Conditional second row
      const conditionalFields: { name: string; value: string; inline: boolean }[] = [];
      if (callout.hmsRequired) {
        conditionalFields.push({ name: "[HM's]", value: callout.hmsRequired, inline: true });
      }
      if (callout.notes) {
        conditionalFields.push({ name: '[DANGER]', value: callout.notes, inline: true });
      }
      if (conditionalFields.length > 0) {
        embed.addFields(...conditionalFields);
      }

      if (sprite) embed.setThumbnail(sprite);
      embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

      await message.edit({ embeds: [embed], components: [] });
      return;
    }

    // ALPHA & PHENO - Keep original format
    const seenCount = callout.seenCount || 0;

    const embed = EmbedBuilder.from(message.embeds[0])
      .setColor(status === 'ended_early' ? 0xE74C3C : 0x95A5A6)
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Status:** ${statusDisplay}\n` +
        `**Confirmed:** 👀 ${seenCount} players\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
      );

    await message.edit({ embeds: [embed], components: [] });
  } catch (err) {
    console.error('Failed to update public status:', err);
  }
}

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isStringSelectMenu()) {
      await handleSelectMenu(interaction);
    } else if (interaction.isModalSubmit()) {
      await handleModalSubmit(interaction);
    } else if (interaction.isButton()) {
      await handleButton(interaction);
    }
  } catch (err) {
    console.error('Interaction error:', err);
  }
});

async function handleSelectMenu(interaction: any) {
  const { customId, values } = interaction;
  const selected = values[0];

  if (customId === 'callout_select') {
    // Reset the dropdown immediately
    const resetSelectMenu = new StringSelectMenuBuilder()
      .setCustomId('callout_select')
      .setPlaceholder('📝 Select a callout type...')
      .addOptions(
        { label: 'Report a Swarm', description: 'Pokemon swarm location', value: 'report_swarm', emoji: '🌊' },
        { label: 'Report an Alpha', description: 'Alpha Pokemon sighting', value: 'report_alpha', emoji: '⭐' },
        { label: 'Report a Phenomenon', description: 'Phenomenon spot', value: 'report_pheno', emoji: '✨' }
      );
    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(resetSelectMenu);
    await interaction.message.edit({ components: [row] });

    if (selected === 'report_swarm') await showSwarmModal(interaction);
    else if (selected === 'report_alpha') await showAlphaModal(interaction);
    else if (selected === 'report_pheno') await showPhenoModal(interaction);
  } else if (customId === 'service_select') {
    // Reset the dropdown immediately with custom emojis
    const boxesEmoji = { id: CUSTOM_EMOJIS.boxes, name: 'boxes' };
    const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };
    const resetSelectMenu = new StringSelectMenuBuilder()
      .setCustomId('service_select')
      .setPlaceholder('🛒 Select a service...')
      .addOptions(
        { label: 'Sell Pokemon Boxes', description: 'List boxes for sale', value: 'sell_boxes', emoji: boxesEmoji },
        { label: 'EV & Levelling', description: 'Coming soon...', value: 'ev_service', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } },
        { label: 'Breeding Service', description: 'Coming soon...', value: 'breeding_service', emoji: { name: '🥚' } }
      );
    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(resetSelectMenu);
    await interaction.message.edit({ components: [row] });

    if (selected === 'sell_boxes') await showBoxesModal(interaction);
    else await interaction.reply({ content: '🚧 This service is coming soon!', ephemeral: true });
  } else if (customId.startsWith('flag_select_')) {
    await handleFlagSelection(interaction);
  } else if (customId === 'mod_callout_select') {
    if (selected === 'no_callouts') {
      await interaction.reply({ content: '📭 No active callouts to manage.', ephemeral: true });
    } else if (selected.startsWith('manage_')) {
      await showModeratorActions(interaction, parseInt(selected.replace('manage_', '')));
    }
  } else if (customId.startsWith('mod_action_')) {
    await handleModeratorAction(interaction);
  } else if (customId === 'pheno_type_select') {
    await showPhenoLocationSelect(interaction, selected);
  } else if (customId.startsWith('pheno_location_')) {
    await handlePhenoLocationSelect(interaction);
  } else if (customId === 'dashboard_select') {
    // Reset dropdown with custom emojis (keep dashboard public)
    const resetSelectMenu = new StringSelectMenuBuilder()
      .setCustomId('dashboard_select')
      .setPlaceholder('📖 Select an option...')
      .addOptions(
        { label: 'Pokemon Information', description: 'Search for Pokemon data', value: 'pokemon_info', emoji: { name: '🔍' } },
        { label: 'HM Locations', description: 'Find HMs in each region', value: 'hm_locations', emoji: { id: STAT_EMOJIS.hm, name: 'hm' } },
        { label: 'Training Locations', description: 'Best EV/EXP spots', value: 'training_spots', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } },
        { label: 'Berry Helper', description: 'Track your berry farm', value: 'berry_helper', emoji: { id: BERRY_EMOJIS.leppaberry, name: 'leppaberry' } }
      );
    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(resetSelectMenu);
    await interaction.message.edit({ components: [row] });

    // All dashboard responses are now ephemeral (private to user)
    if (selected === 'hm_locations') await showHMRegionSelectEphemeral(interaction);
    else if (selected === 'pokemon_info') await showPokemonSearchModal(interaction);
    else if (selected === 'training_spots') await showTrainingSelectEphemeral(interaction);
    else if (selected === 'berry_helper') {
      // Berry Helper should always be ephemeral - reply separately, don't update the dashboard
      await interaction.reply({ content: 'Opening your Berry Farm...', ephemeral: true });
      await showBerryHelperMainMenuEphemeral(interaction);
    }
  } else if (customId === 'hm_region_select') {
    await showHMLocations(interaction, selected);
  } else if (customId === 'training_type_select') {
    await showTrainingLocations(interaction, selected);
  } else if (customId === 'hm_region_select_ephemeral') {
    await showHMLocationsEphemeral(interaction, selected);
  } else if (customId === 'training_type_select_ephemeral') {
    await showTrainingLocationsEphemeral(interaction, selected);
  } else if (customId === 'berry_back') {
    await showBerryHelperMainMenu(interaction);
  } else if (customId.startsWith('berry_plant_page_')) {
    const page = parseInt(customId.replace('berry_plant_page_', ''));
    await showBerryPlantSelect(interaction, page);
  } else if (customId === 'berry_plant_select') {
    await plantBerry(interaction, selected);
  } else if (customId === 'berry_water_select') {
    await waterBerry(interaction, parseInt(selected));
  } else if (customId === 'berry_remove_select') {
    await removeBerry(interaction, parseInt(selected));
  } else if (customId === 'berry_harvest_select') {
    await harvestBerry(interaction, parseInt(selected));
  } else if (customId === 'berry_info_select') {
    if (selected.startsWith('planted_')) {
      const plantingId = parseInt(selected.replace('planted_', ''));
      await showPlantedBerryDetails(interaction, plantingId);
    } else {
      await showBerryDetails(interaction, selected);
    }
  } else if (customId.startsWith('box_gender_')) {
    await handleBoxGenderSelect(interaction);
  } else if (customId.startsWith('pokeball_select_')) {
    await handlePokeballSelect(interaction);
  }
}

async function handleModalSubmit(interaction: any) {
  const { customId } = interaction;
  
  if (customId === 'swarm_modal') await handleSwarmSubmission(interaction);
  else if (customId === 'alpha_modal') await handleAlphaSubmission(interaction);
  else if (customId === 'pheno_modal') await handlePhenoSubmission(interaction);
  else if (customId === 'boxes_modal') await handleBoxesSubmission(interaction);
  else if (customId === 'pokemon_search_modal') {
    const pokemonName = interaction.fields.getTextInputValue('pokemon_name');
    await showPokemonInfoFromModal(interaction, pokemonName);
  }
  else if (customId.startsWith('timer_modal_')) await handleTimerSubmission(interaction);
  else if (customId.startsWith('edit_modal_')) await handleEditSubmission(interaction);
  else if (customId.startsWith('flag_info_modal_')) await handleFlagInfoSubmission(interaction);
  else if (customId.startsWith('mod_timer_modal_')) await handleModTimerSubmission(interaction);
  else if (customId.startsWith('mod_edit_modal_')) await handleModEditSubmission(interaction);
  else if (customId.startsWith('purchase_modal_')) await handlePurchaseModalSubmit(interaction);
  else if (customId.startsWith('seller_confirm_')) await handleSellerConfirmModal(interaction);
}

async function handleSellerConfirmModal(interaction: any) {
  const tradeId = parseInt(interaction.customId.replace('seller_confirm_', ''));
  const boxesSold = parseInt(interaction.fields.getTextInputValue('boxes_sold'));
  
  const trade = await storage.getBoxTrade(tradeId);
  if (!trade) {
    await interaction.reply({ content: '❌ Trade not found.', ephemeral: true });
    return;
  }

  if (isNaN(boxesSold) || boxesSold < 1 || boxesSold > trade.requestedBoxes) {
    await interaction.reply({ 
      content: `❌ Invalid quantity. Please enter 1-${trade.requestedBoxes}.`, 
      ephemeral: true 
    });
    return;
  }

  await storage.updateBoxTrade(tradeId, { 
    sellerConfirmed: true,
    sellerConfirmedBoxes: boxesSold
  });

  await interaction.reply({ content: `✅ You confirmed selling **${boxesSold}** boxes!`, ephemeral: true });
  await updateTradeEmbed(tradeId, interaction.guild);
  await checkTradeCompletion(tradeId, interaction.guild);
}

async function handleButton(interaction: any) {
  const { customId } = interaction;
  
  if (customId.startsWith('set_timer_')) await showTimerModal(interaction);
  else if (customId.startsWith('approve_callout_')) await handleApproveCallout(interaction);
  else if (customId.startsWith('deny_callout_')) await handleDenyCallout(interaction);
  else if (customId.startsWith('edit_callout_')) await showEditModal(interaction);
  else if (customId.startsWith('seen_callout_')) await handleSeenCallout(interaction);
  else if (customId.startsWith('flag_callout_')) await showFlagMenu(interaction);
  else if (customId.startsWith('request_purchase_')) {
    await handleRequestPurchase(interaction);
  } else if (customId.startsWith('remove_listing_')) {
    await handleRemoveListing(interaction);
  } else if (customId === 'refresh_mod_panel') {
    await handleRefreshModPanel(interaction);
  } else if (customId.startsWith('mod_end_early_')) await handleModEndEarlyCallout(interaction);
  else if (customId.startsWith('mod_end_')) await handleModEndCallout(interaction);
  else if (customId.startsWith('mod_edit_')) await showModEditModal(interaction);
  else if (customId.startsWith('mod_timer_')) await showModTimerModal(interaction);
  else if (customId.startsWith('mod_remove_')) await handleModRemoveCallout(interaction);
  else if (customId.startsWith('mod_stats_')) await handleModShowStats(interaction);
  else if (customId.startsWith('trade_complete_')) await handleTradeComplete(interaction);
  else if (customId.startsWith('trade_cancel_')) await handleTradeCancel(interaction);
  else if (customId.startsWith('trade_report_')) await handleTradeReport(interaction);
  else if (customId.startsWith('claim_trade_')) await handleClaimTrade(interaction);
  else if (customId === 'pheno_cancel') await interaction.update({ content: '❌ Report cancelled.', embeds: [], components: [] });
  else if (customId === 'pheno_back') await handlePhenoBack(interaction);
  else if (customId === 'dashboard_pokemon_search') await showPokemonSearchModal(interaction);
  else if (customId.startsWith('pokemon_moves_')) await showPokemonMoves(interaction);
  else if (customId.startsWith('pokemon_locations_')) await showPokemonLocations(interaction);
  else if (customId.startsWith('pokemon_stats_')) await showPokemonStats(interaction);
  else if (customId.startsWith('pokemon_catch_')) await showPokemonCatchRates(interaction);
  else if (customId.startsWith('pokemon_back_')) await showPokemonInfo(interaction, interaction.customId.replace('pokemon_back_', ''));
  else if (customId === 'dashboard_back') await showDashboardMain(interaction);
  else if (customId === 'hm_back') await showHMRegionSelect(interaction);
  else if (customId === 'training_back') await showTrainingSelect(interaction);
  else if (customId === 'hm_back_ephemeral') await showHMRegionSelectFromButton(interaction);
  else if (customId === 'training_back_ephemeral') await showTrainingSelectFromButton(interaction);
  else if (customId.startsWith('training_page_ephemeral:')) {
    const parts = customId.split(':');
    const stat = parts[1];
    const page = parseInt(parts[2], 10);
    await showTrainingLocationsEphemeral(interaction, stat, page);
  }
  else if (customId.startsWith('training_page:')) {
    const parts = customId.split(':');
    const stat = parts[1];
    const page = parseInt(parts[2], 10);
    await showTrainingLocations(interaction, stat, page);
  }
  // Berry Helper buttons
  else if (customId.startsWith('berry_plant_page_')) {
    const page = parseInt(customId.replace('berry_plant_page_', ''));
    await showBerryPlantSelect(interaction, page);
  }
  else if (customId === 'berry_plant') await showBerryPlantSelect(interaction);
  else if (customId === 'berry_water') await showWaterSelect(interaction);
  else if (customId === 'berry_remove') await showRemoveSelect(interaction);
  else if (customId === 'berry_info') await showBerryInfo(interaction);
  else if (customId === 'berry_back') await showBerryHelperMainMenu(interaction);
  else if (customId === 'berry_encyclopedia') await showBerryEncyclopedia(interaction);
  else if (customId === 'berry_harvest_all') await harvestAllBerries(interaction);
  else if (customId === 'berry_close') {
    await interaction.update({ content: 'Berry Helper closed. Use the dashboard to open it again!', embeds: [], components: [] });
  }
}

// Ephemeral back button handlers (update existing ephemeral message)
async function showHMRegionSelectFromButton(interaction: any) {
  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setAuthor({ name: 'HM LOCATIONS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hm-normal.png' })
    .setTitle('🗺️ Select a Region')
    .setDescription('Choose a region to see all HM locations:\n\n> *Data sourced from pokemmohub.com & PokeMMO Wiki*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/130.gif')
    .setFooter({ text: 'PókeStop#2899 • Only you can see this' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('hm_region_select_ephemeral')
    .setPlaceholder('🌍 Select a region...')
    .addOptions(
      { label: 'Kanto', description: 'Generation I region', value: 'kanto', emoji: { name: '🔴' } },
      { label: 'Johto', description: 'Generation II region', value: 'johto', emoji: { name: '🟡' } },
      { label: 'Hoenn', description: 'Generation III region', value: 'hoenn', emoji: { name: '🟢' } },
      { label: 'Sinnoh', description: 'Generation IV region', value: 'sinnoh', emoji: { name: '🔵' } },
      { label: 'Unova', description: 'Generation V region', value: 'unova', emoji: { name: '⚪' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showTrainingSelectFromButton(interaction: any) {
  const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };

  const embed = new EmbedBuilder()
    .setColor(0xE74C3C)
    .setAuthor({ name: 'TRAINING GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/macho-brace.png' })
    .setTitle('<:training:' + CUSTOM_EMOJIS.training + '> Training Locations')
    .setDescription('Select a stat to train:\n\n> *Best horde locations for EV training & levelling!*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/68.gif')
    .setFooter({ text: 'PókeStop#2899 • Only you can see this' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('training_type_select_ephemeral')
    .setPlaceholder('Select a stat to train...')
    .addOptions(
      { label: 'HP Training', description: 'Best HP EV locations', value: 'hp', emoji: { name: '❤️' } },
      { label: 'Attack Training', description: 'Best Attack EV locations', value: 'attack', emoji: { id: STAT_EMOJIS.attack, name: 'attack' } },
      { label: 'Defense Training', description: 'Best Defense EV locations', value: 'defense', emoji: { id: STAT_EMOJIS.defence, name: 'defence' } },
      { label: 'Sp. Attack Training', description: 'Best Sp. Atk EV locations', value: 'spatk', emoji: { id: STAT_EMOJIS.spattack, name: 'spattack' } },
      { label: 'Sp. Defense Training', description: 'Best Sp. Def EV locations', value: 'spdef', emoji: { id: STAT_EMOJIS.spdef, name: 'spdef' } },
      { label: 'Speed Training', description: 'Best Speed EV locations', value: 'speed', emoji: { id: STAT_EMOJIS.speed, name: 'speed' } },
      { label: 'EXP Grinding', description: 'Best levelling spots', value: 'exp', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.update({ embeds: [embed], components: [row] });
}

// Show main dashboard view (for back navigation)
async function showDashboardMain(interaction: any) {
  const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('📖 *COMPANION DASHBOARD*')
    .setDescription(
      'Access comprehensive PokeMMO data and guides!\n\n' +
      '🔍 **Pokemon Info** - Search any Pokemon\n' +
      '<:hm:' + STAT_EMOJIS.hm + '> **HM Locations** - Find HMs in all regions\n' +
      '<:expshare:' + STAT_EMOJIS.expshare + '> **Training Spots** - Best EV & EXP locations\n' +
      '<:leppaberry:' + BERRY_EMOJIS.leppaberry + '> **Berry Helper** - Track your berry farm\n\n' +
      '> *Select an option below to get started!*'
    )
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/143.gif')
    .setFooter({ text: 'PókeStop#2899 • Unofficial PokeMMO Community' })
    .setTimestamp();

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('dashboard_select')
    .setPlaceholder('📖 Select an option...')
    .addOptions(
      { label: 'Pokemon Information', description: 'Search for Pokemon data', value: 'pokemon_info', emoji: { name: '🔍' } },
      { label: 'HM Locations', description: 'Find HMs in each region', value: 'hm_locations', emoji: { id: STAT_EMOJIS.hm, name: 'hm' } },
      { label: 'Training Locations', description: 'Best EV/EXP spots', value: 'training_spots', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } },
      { label: 'Berry Helper', description: 'Track your berry farm', value: 'berry_helper', emoji: { id: BERRY_EMOJIS.leppaberry, name: 'leppaberry' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.update({ embeds: [embed], components: [row] });
}

// ========== EPHEMERAL DASHBOARD FUNCTIONS (Private to user) ==========

async function showHMRegionSelectEphemeral(interaction: any) {
  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setAuthor({ name: 'HM LOCATIONS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hm-normal.png' })
    .setTitle('🗺️ Select a Region')
    .setDescription('Choose a region to see all HM locations:\n\n> *Data sourced from pokemmohub.com & PokeMMO Wiki*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/130.gif')
    .setFooter({ text: 'PókeStop#2899 • Only you can see this' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('hm_region_select_ephemeral')
    .setPlaceholder('🌍 Select a region...')
    .addOptions(
      { label: 'Kanto', description: 'Generation I region', value: 'kanto', emoji: { name: '🔴' } },
      { label: 'Johto', description: 'Generation II region', value: 'johto', emoji: { name: '🟡' } },
      { label: 'Hoenn', description: 'Generation III region', value: 'hoenn', emoji: { name: '🟢' } },
      { label: 'Sinnoh', description: 'Generation IV region', value: 'sinnoh', emoji: { name: '🔵' } },
      { label: 'Unova', description: 'Generation V region', value: 'unova', emoji: { name: '⚪' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function showTrainingSelectEphemeral(interaction: any) {
  const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };

  const embed = new EmbedBuilder()
    .setColor(0xE74C3C)
    .setAuthor({ name: 'TRAINING GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/macho-brace.png' })
    .setTitle('<:training:' + CUSTOM_EMOJIS.training + '> Training Locations')
    .setDescription('Select a stat to train:\n\n> *Best horde locations for EV training & levelling!*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/68.gif')
    .setFooter({ text: 'PókeStop#2899 • Only you can see this' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('training_type_select_ephemeral')
    .setPlaceholder('Select a stat to train...')
    .addOptions(
      { label: 'HP Training', description: 'Best HP EV locations', value: 'hp', emoji: { name: '❤️' } },
      { label: 'Attack Training', description: 'Best Attack EV locations', value: 'attack', emoji: { id: STAT_EMOJIS.attack, name: 'attack' } },
      { label: 'Defense Training', description: 'Best Defense EV locations', value: 'defense', emoji: { id: STAT_EMOJIS.defence, name: 'defence' } },
      { label: 'Sp. Attack Training', description: 'Best Sp. Atk EV locations', value: 'spatk', emoji: { id: STAT_EMOJIS.spattack, name: 'spattack' } },
      { label: 'Sp. Defense Training', description: 'Best Sp. Def EV locations', value: 'spdef', emoji: { id: STAT_EMOJIS.spdef, name: 'spdef' } },
      { label: 'Speed Training', description: 'Best Speed EV locations', value: 'speed', emoji: { id: STAT_EMOJIS.speed, name: 'speed' } },
      { label: 'EXP Grinding', description: 'Best levelling spots', value: 'exp', emoji: { id: STAT_EMOJIS.expshare, name: 'expshare' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function showHMLocationsEphemeral(interaction: any, region: string) {
  const hmData = HM_DATA[region];
  if (!hmData) {
    await interaction.update({ content: '❌ Region not found.' });
    return;
  }

  const regionColors: Record<string, number> = { kanto: 0xE74C3C, johto: 0xF1C40F, hoenn: 0x2ECC71, sinnoh: 0x3498DB, unova: 0x9B59B6 };
  const regionEmojis: Record<string, string> = { kanto: '🔴', johto: '🟡', hoenn: '🟢', sinnoh: '🔵', unova: '⚪' };

  let description = '';
  for (const hm of hmData) {
    const loc = hm.locations[0];
    description += `**${hm.name}**\n`;
    description += `📍 ${loc.location}\n`;
    description += `📋 *${loc.requirements}*\n`;
    if (loc.badge) description += `🏅 Badge: ${loc.badge}\n`;
    description += '\n';
  }

  if (region === 'unova') {
    description += '> **Note:** Unova does NOT require badges to use HMs in the field!';
  }

  const embed = new EmbedBuilder()
    .setColor(regionColors[region] || 0x5865F2)
    .setAuthor({ name: 'POKEMMO HM GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hm-normal.png' })
    .setTitle(`${regionEmojis[region]} ${region.charAt(0).toUpperCase() + region.slice(1)} HMs`)
    .setDescription(description)
    .setFooter({ text: 'Source: pokemmohub.com & PokeMMO Wiki • Only you can see this' })
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('hm_back_ephemeral').setLabel('Back to Regions').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showTrainingLocationsEphemeral(interaction: any, stat: string, page: number = 0) {
  const trainingData = TRAINING_DATA[stat];
  if (!trainingData) {
    await interaction.update({ content: '❌ Training data not found.' });
    return;
  }

  const ITEMS_PER_PAGE = 5;
  const totalLocations = trainingData.locations.length;
  const totalPages = Math.ceil(totalLocations / ITEMS_PER_PAGE);
  const startIdx = page * ITEMS_PER_PAGE;
  const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, totalLocations);
  const pageLocations = trainingData.locations.slice(startIdx, endIdx);

  let description = `**Best ${trainingData.stat} Training Spots**\n\n`;
  
  for (const loc of pageLocations) {
    description += `${trainingData.emoji} **${loc.name}**\n`;
    description += `🎯 ${loc.pokemon} | 🌍 ${loc.region}\n`;
    if (loc.evs > 0) description += `📊 +${loc.evs} EVs per horde\n`;
    if (loc.notes) description += `💡 *${loc.notes}*\n`;
    description += '\n';
  }

  // Only show tips on first page
  if (page === 0) {
    if (stat === 'exp') {
      description += '> **Pro Tips:** Use Lucky Egg (+50% XP), AoE moves, Sweet Scent';
    } else {
      description += '> **Pro Tips:** Macho Brace doubles EVs, Sweet Scent + AoE';
    }
  }

  const embed = new EmbedBuilder()
    .setColor(stat === 'exp' ? 0xF1C40F : 0xE74C3C)
    .setAuthor({ name: 'POKEMMO TRAINING GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/macho-brace.png' })
    .setTitle(`${trainingData.emoji} ${trainingData.stat} Training`)
    .setDescription(description)
    .setFooter({ text: `Page ${page + 1}/${totalPages} • Source: pokemmohub.com & PokeMMO Wiki` })
    .setTimestamp();

  const buttons: ButtonBuilder[] = [
    new ButtonBuilder().setCustomId('training_back_ephemeral').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  ];

  // Add pagination buttons if needed
  if (totalPages > 1) {
    if (page > 0) {
      buttons.push(new ButtonBuilder().setCustomId(`training_page_ephemeral:${stat}:${page - 1}`).setLabel('Previous').setStyle(ButtonStyle.Primary).setEmoji('◀️'));
    }
    if (page < totalPages - 1) {
      buttons.push(new ButtonBuilder().setCustomId(`training_page_ephemeral:${stat}:${page + 1}`).setLabel('Next').setStyle(ButtonStyle.Primary).setEmoji('▶️'));
    }
  }

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

  await interaction.update({ embeds: [embed], components: [row] });
}

// ========== DASHBOARD FUNCTIONS ==========

async function showHMRegionSelect(interaction: any) {
  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setAuthor({ name: 'HM LOCATIONS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hm-normal.png' })
    .setTitle('🗺️ Select a Region')
    .setDescription('Choose a region to see all HM locations:\n\n> *Data sourced from pokemmohub.com & PokeMMO Wiki*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/130.gif')
    .setFooter({ text: 'PókeStop#2899' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('hm_region_select')
    .setPlaceholder('🌍 Select a region...')
    .addOptions(
      { label: 'Kanto', description: 'Generation I region', value: 'kanto', emoji: { name: '🔴' } },
      { label: 'Johto', description: 'Generation II region', value: 'johto', emoji: { name: '🟡' } },
      { label: 'Hoenn', description: 'Generation III region', value: 'hoenn', emoji: { name: '🟢' } },
      { label: 'Sinnoh', description: 'Generation IV region', value: 'sinnoh', emoji: { name: '🔵' } },
      { label: 'Unova', description: 'Generation V region', value: 'unova', emoji: { name: '⚪' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  
  const backButton = new ButtonBuilder()
    .setCustomId('dashboard_back')
    .setLabel('Back to Dashboard')
    .setStyle(ButtonStyle.Secondary)
    .setEmoji('⬅️');
  
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(backButton);

  // Update existing message instead of creating new one
  await interaction.update({ embeds: [embed], components: [row, row2] });
}

async function showHMLocations(interaction: any, region: string) {
  const hmData = HM_DATA[region];
  if (!hmData) {
    await interaction.reply({ content: '❌ Region not found.', ephemeral: true });
    return;
  }

  const regionColors: Record<string, number> = { kanto: 0xE74C3C, johto: 0xF1C40F, hoenn: 0x2ECC71, sinnoh: 0x3498DB, unova: 0x9B59B6 };
  const regionEmojis: Record<string, string> = { kanto: '🔴', johto: '🟡', hoenn: '🟢', sinnoh: '🔵', unova: '⚪' };

  let description = '';
  for (const hm of hmData) {
    const loc = hm.locations[0];
    description += `**${hm.name}**\n`;
    description += `📍 ${loc.location}\n`;
    description += `📋 *${loc.requirements}*\n`;
    if (loc.badge) description += `🏅 Badge: ${loc.badge}\n`;
    description += '\n';
  }

  if (region === 'unova') {
    description += '> **Note:** Unova does NOT require badges to use HMs in the field!';
  }

  const embed = new EmbedBuilder()
    .setColor(regionColors[region] || 0x5865F2)
    .setAuthor({ name: 'POKEMMO HM GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hm-normal.png' })
    .setTitle(`${regionEmojis[region]} ${region.charAt(0).toUpperCase() + region.slice(1)} HMs`)
    .setDescription(description)
    .setFooter({ text: 'Source: pokemmohub.com & PokeMMO Wiki' })
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('hm_back').setLabel('Back to Regions').setStyle(ButtonStyle.Secondary).setEmoji('⬅️'),
    new ButtonBuilder().setCustomId('dashboard_back').setLabel('Back to Dashboard').setStyle(ButtonStyle.Secondary).setEmoji('🏠')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showTrainingSelect(interaction: any) {
  const embed = new EmbedBuilder()
    .setColor(0xE74C3C)
    .setAuthor({ name: 'TRAINING LOCATIONS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/rare-candy.png' })
    .setTitle('💪 Select Training Type')
    .setDescription('What would you like to train?\n\n> *All spots use horde encounters for efficiency*')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/448.gif')
    .setFooter({ text: 'PókeStop#2899' });

  // Use custom training emoji
  const trainingEmoji = { id: CUSTOM_EMOJIS.training, name: 'training' };

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('training_type_select')
    .setPlaceholder('📊 Select stat to train...')
    .addOptions(
      { label: 'EXP & Leveling', description: 'Best spots to level up fast', value: 'exp', emoji: trainingEmoji },
      { label: 'HP EVs', description: 'Train HP stat (+10 EVs/horde)', value: 'hp', emoji: { name: '❤️' } },
      { label: 'Attack EVs', description: 'Train Attack stat (+10 EVs/horde)', value: 'attack', emoji: { name: '⚔️' } },
      { label: 'Defense EVs', description: 'Train Defense stat (+10 EVs/horde)', value: 'defense', emoji: { name: '🛡️' } },
      { label: 'Sp. Attack EVs', description: 'Train Special Attack (+10 EVs/horde)', value: 'spatk', emoji: { name: '✨' } },
      { label: 'Sp. Defense EVs', description: 'Train Special Defense (+10 EVs/horde)', value: 'spdef', emoji: { name: '💫' } },
      { label: 'Speed EVs', description: 'Train Speed stat (+10 EVs/horde)', value: 'speed', emoji: { name: '💨' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  
  const backButton = new ButtonBuilder()
    .setCustomId('dashboard_back')
    .setLabel('Back to Dashboard')
    .setStyle(ButtonStyle.Secondary)
    .setEmoji('⬅️');
  
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(backButton);

  // Update existing message instead of creating new one
  await interaction.update({ embeds: [embed], components: [row, row2] });
}

async function showTrainingLocations(interaction: any, stat: string, page: number = 0) {
  const trainingData = TRAINING_DATA[stat];
  if (!trainingData) {
    await interaction.reply({ content: '❌ Training data not found.', ephemeral: true });
    return;
  }

  const ITEMS_PER_PAGE = 5;
  const totalLocations = trainingData.locations.length;
  const totalPages = Math.ceil(totalLocations / ITEMS_PER_PAGE);
  const startIdx = page * ITEMS_PER_PAGE;
  const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, totalLocations);
  const pageLocations = trainingData.locations.slice(startIdx, endIdx);

  let description = `**Best ${trainingData.stat} Training Spots**\n\n`;
  
  for (const loc of pageLocations) {
    description += `${trainingData.emoji} **${loc.name}**\n`;
    description += `🎯 ${loc.pokemon} | 🌍 ${loc.region}\n`;
    if (loc.evs > 0) description += `📊 +${loc.evs} EVs per horde\n`;
    if (loc.notes) description += `💡 *${loc.notes}*\n`;
    description += '\n';
  }

  if (page === 0) {
    if (stat === 'exp') {
      description += '> **Pro Tips:** Use Lucky Egg (+50% XP), AoE moves, Sweet Scent';
    } else {
      description += '> **Pro Tips:** Macho Brace doubles EVs, Sweet Scent + AoE';
    }
  }

  const embed = new EmbedBuilder()
    .setColor(stat === 'exp' ? 0xF1C40F : 0xE74C3C)
    .setAuthor({ name: 'POKEMMO TRAINING GUIDE', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/macho-brace.png' })
    .setTitle(`${trainingData.emoji} ${trainingData.stat} Training`)
    .setDescription(description)
    .setFooter({ text: `Page ${page + 1}/${totalPages} • Source: pokemmohub.com & PokeMMO Wiki` })
    .setTimestamp();

  const buttons: ButtonBuilder[] = [
    new ButtonBuilder().setCustomId('training_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  ];

  if (totalPages > 1) {
    if (page > 0) {
      buttons.push(new ButtonBuilder().setCustomId(`training_page:${stat}:${page - 1}`).setLabel('Previous').setStyle(ButtonStyle.Primary).setEmoji('◀️'));
    }
    if (page < totalPages - 1) {
      buttons.push(new ButtonBuilder().setCustomId(`training_page:${stat}:${page + 1}`).setLabel('Next').setStyle(ButtonStyle.Primary).setEmoji('▶️'));
    }
  }

  buttons.push(new ButtonBuilder().setCustomId('dashboard_back').setLabel('Dashboard').setStyle(ButtonStyle.Secondary).setEmoji('🏠'));

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

  await interaction.update({ embeds: [embed], components: [row] });
}

// ========== BERRY HELPER FUNCTIONS ==========

// Calculate current water level based on drainage over time
// PokeMMO Mechanics:
// - First 4 droplets (5→1) drain in ~7h total (~105 min each)
// - Final droplet (1→0) lasts 3h (180 min)
// - Total drain time from 5→0 = 7h + 3h = 10h (600 minutes)
function getCurrentWaterLevel(planting: any): number {
  const storedWater = planting.waterCount || 0;
  if (storedWater === 0) return 0;
  
  const lastWateredAt = planting.lastWateredAt ? new Date(planting.lastWateredAt) : new Date(planting.plantedAt);
  const now = new Date();
  const minutesSinceWater = Math.floor((now.getTime() - lastWateredAt.getTime()) / 60000);
  
  // Drainage rates per PokeMMO:
  // - Droplets 5→1 (4 droplets): 7 hours = 420 min, so ~105 min per droplet
  // - Droplet 1→0 (final): 3 hours = 180 min
  const MINUTES_PER_DROPLET = 105; // First 4 droplets
  const FINAL_DROPLET_MINUTES = 180; // Last droplet takes longer
  
  let currentWater = storedWater;
  let remainingMinutes = minutesSinceWater;
  
  // Drain droplets 5→1 first (105 min each)
  while (currentWater > 1 && remainingMinutes >= MINUTES_PER_DROPLET) {
    currentWater--;
    remainingMinutes -= MINUTES_PER_DROPLET;
  }
  
  // Drain final droplet (180 min)
  if (currentWater === 1 && remainingMinutes >= FINAL_DROPLET_MINUTES) {
    currentWater = 0;
  }
  
  return currentWater;
}

// Calculate time until water level drains and user should water again
// Based on PokeMMO mechanics: 5→1 in ~7h (~105 min/droplet), 1→0 in 3h
function getNextWaterTime(planting: any, berry: any): string {
  if (!planting || !berry) return '';
  
  const currentWater = getCurrentWaterLevel(planting);
  
  // If already at 5, calculate when next droplet will drain
  if (currentWater >= 5) {
    const lastWateredAt = planting.lastWateredAt ? new Date(planting.lastWateredAt) : new Date(planting.plantedAt);
    const now = new Date();
    const minutesSinceWater = Math.floor((now.getTime() - lastWateredAt.getTime()) / 60000);
    const MINUTES_PER_DROPLET = 105;
    
    // Time until first droplet drains (water will go from 5→4)
    const minutesUntilDrain = MINUTES_PER_DROPLET - (minutesSinceWater % MINUTES_PER_DROPLET);
    
    if (minutesUntilDrain > 0) {
      const hours = Math.floor(minutesUntilDrain / 60);
      const mins = minutesUntilDrain % 60;
      if (hours > 0) {
        return ` ✅ Full (drains in ${hours}H ${mins}M)`;
      }
      return ` ✅ Full (drains in ${mins}M)`;
    }
  }
  
  // If water level is below 5, user should water now
  if (currentWater < 5) {
    return '\n   💦 **Water now!**';
  }
  
  return '';
}

async function showBerryHelperMainMenu(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);

  let description = '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                    '**Welcome to your Berry Farm!**\n\n';
  
  if (plantings.length === 0) {
    description += '> You have no berries planted.\n> Use the buttons below to get started!\n\n';
  } else {
    description += '**Your Active Plantings:**\n';
    for (const planting of plantings) {
      const berryInfo = BERRY_DATA[planting.berryType];
      const displayName = berryInfo?.displayName || planting.berryType;
      const emojiId = BERRY_EMOJIS[planting.berryType];
      const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';
      
      const now = new Date();
      const harvestTime = new Date(planting.harvestAt);
      const isReady = now >= harvestTime;
      
      const currentWater = getCurrentWaterLevel(planting);
      const waterDrops = '💧'.repeat(currentWater) + '⬜'.repeat(5 - currentWater);
      
      if (isReady) {
        description += `${emoji} **${displayName}** - Plot ${planting.plotNumber}\n`;
        description += `   ✅ **Ready to Harvest!**\n   🌊 **Water Level:** ${waterDrops}\n\n`;
      } else {
        const timeLeft = formatTimeRemaining(harvestTime);
        let nextWaterInfo = '';
        if (currentWater < 5) {
          nextWaterInfo = getNextWaterTime(planting, berryInfo);
        }
        description += `${emoji} **${displayName}** - Plot ${planting.plotNumber}\n`;
        description += `   ⏰ **Harvest:** ${timeLeft}\n   🌊 **Water Level:** ${waterDrops}${nextWaterInfo}\n\n`;
      }
    }
  }

  description += '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                 '🌱 **Plant** - Start growing a new berry\n' +
                 '💧 **Water** - Water your growing berries\n' +
                 '🗑️ **Remove** - Remove a berry from your farm\n' +
                 '📖 **Berry Info** - View berry growth data';

  const embed = new EmbedBuilder()
    .setColor(0x2ECC71)
    .setAuthor({ name: 'BERRY HELPER', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/sitrus-berry.png' })
    .setTitle('<:leppaberry:' + BERRY_EMOJIS.leppaberry + '> Your Berry Farm')
    .setDescription(description)
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png')
    .setFooter({ text: 'PókeStop#2899 • Manage your plots' })
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_plant').setLabel('Plant').setStyle(ButtonStyle.Success).setEmoji('🌱'),
    new ButtonBuilder().setCustomId('berry_water').setLabel('Water').setStyle(ButtonStyle.Primary).setEmoji('💧'),
    new ButtonBuilder().setCustomId('berry_remove').setLabel('Remove').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
    new ButtonBuilder().setCustomId('berry_info').setLabel('Berry Info').setStyle(ButtonStyle.Secondary).setEmoji('📖'),
    new ButtonBuilder().setCustomId('dashboard_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  if (interaction.message) {
    await interaction.update({ embeds: [embed], components: [row] });
  } else {
    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  }
}

async function showBerryHelperMainMenuEphemeral(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);

  let description = '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                    '**Welcome to your Berry Farm!**\n\n';
  
  if (plantings.length === 0) {
    description += '> You have no berries planted.\n> Use the buttons below to get started!\n\n';
  } else {
    description += '**Your Active Plantings:**\n';
    for (const planting of plantings) {
      const berryInfo = BERRY_DATA[planting.berryType];
      const displayName = berryInfo?.displayName || planting.berryType;
      const emojiId = BERRY_EMOJIS[planting.berryType];
      const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';
      
      const now = new Date();
      const harvestTime = new Date(planting.harvestAt);
      const isReady = now >= harvestTime;
      
      const currentWater = getCurrentWaterLevel(planting);
      const waterDrops = '💧'.repeat(currentWater) + '⬜'.repeat(5 - currentWater);
      
      if (isReady) {
        description += `${emoji} **${displayName}** - Plot ${planting.plotNumber}\n`;
        description += `   ✅ **Ready to Harvest!**\n   🌊 **Water Level:** ${waterDrops}\n\n`;
      } else {
        const timeLeft = formatTimeRemaining(harvestTime);
        let nextWaterInfo = '';
        if (currentWater < 5) {
          nextWaterInfo = getNextWaterTime(planting, berryInfo);
        }
        description += `${emoji} **${displayName}** - Plot ${planting.plotNumber}\n`;
        description += `   ⏰ **Harvest:** ${timeLeft}\n   🌊 **Water Level:** ${waterDrops}${nextWaterInfo}\n\n`;
      }
    }
  }

  description += '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                 '🌱 **Plant** - Start growing a new berry\n' +
                 '💧 **Water** - Water your growing berries\n' +
                 '🗑️ **Remove** - Remove a berry from your farm\n' +
                 '📖 **Berry Info** - View berry growth data';

  const embed = new EmbedBuilder()
    .setColor(0x2ECC71)
    .setAuthor({ name: 'BERRY HELPER', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/sitrus-berry.png' })
    .setTitle('<:leppaberry:' + BERRY_EMOJIS.leppaberry + '> Your Berry Farm')
    .setDescription(description)
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png')
    .setFooter({ text: 'PókeStop#2899 • Manage your plots' })
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_plant').setLabel('Plant').setStyle(ButtonStyle.Success).setEmoji('🌱'),
    new ButtonBuilder().setCustomId('berry_water').setLabel('Water').setStyle(ButtonStyle.Primary).setEmoji('💧'),
    new ButtonBuilder().setCustomId('berry_remove').setLabel('Remove').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
    new ButtonBuilder().setCustomId('berry_info').setLabel('Berry Info').setStyle(ButtonStyle.Secondary).setEmoji('📖'),
    new ButtonBuilder().setCustomId('berry_close').setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('✖️')
  );

  await interaction.editReply({ content: null, embeds: [embed], components: [row] });
}

async function showBerryPlantSelect(interaction: any, page: number = 0) {
  try {
    const BERRY_PAGE_SIZE = 25;
    
    // Sort all berries by grow time (shortest to longest)
    const sortedBerries = Object.keys(BERRY_DATA).sort((a, b) => {
      return BERRY_DATA[a].growTime - BERRY_DATA[b].growTime;
    });

    const totalPages = Math.ceil(sortedBerries.length / BERRY_PAGE_SIZE);
    const startIdx = page * BERRY_PAGE_SIZE;
    const pageBerries = sortedBerries.slice(startIdx, startIdx + BERRY_PAGE_SIZE);

    const options = pageBerries.map(berryKey => {
      const berry = BERRY_DATA[berryKey];
      const hours = Math.floor(berry.growTime / 60);
      const mins = berry.growTime % 60;
      const timeStr = hours > 0 ? `${hours}H ${mins}M` : `${mins}M`;
      const emojiId = BERRY_EMOJIS[berryKey];
      const option: any = {
        label: berry.displayName,
        description: `${timeStr} grow time • ${berry.effect}`.substring(0, 100),
        value: berryKey
      };
      if (emojiId && emojiId.length > 0) {
        option.emoji = { id: emojiId, name: berryKey };
      }
      return option;
    });

    const embed = new EmbedBuilder()
      .setColor(0x2ECC71)
      .setAuthor({ name: 'PLANT A BERRY', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/sitrus-berry.png' })
      .setTitle(`🌱 Select a Berry to Plant (Page ${page + 1}/${totalPages})`)
      .setDescription('Choose a berry type from the dropdown below.\n\n> Sorted by shortest growth time first!')
      .setFooter({ text: 'PókeStop#2899' });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('berry_plant_select')
      .setPlaceholder('Select a berry to plant...')
      .addOptions(options);

    const rows = [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu)];
    
    const navButtons = [];
    navButtons.push(new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️'));
    
    if (page > 0) {
      navButtons.push(new ButtonBuilder().setCustomId(`berry_plant_page_${page - 1}`).setLabel('Prev Page').setStyle(ButtonStyle.Primary).setEmoji('◀️'));
    }
    if (page < totalPages - 1) {
      navButtons.push(new ButtonBuilder().setCustomId(`berry_plant_page_${page + 1}`).setLabel('Next Page').setStyle(ButtonStyle.Primary).setEmoji('▶️'));
    }

    rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(navButtons));

    await interaction.update({ embeds: [embed], components: rows });
  } catch (error) {
    console.error('Error in showBerryPlantSelect:', error);
    await interaction.update({ content: '❌ Error loading berry options.', embeds: [], components: [] });
  }
}

async function plantBerry(interaction: any, berryType: string) {
  const userId = interaction.user.id;
  const existingPlantings = await storage.getActiveBerryPlantings(userId);
  
  if (existingPlantings.length >= 6) {
    await interaction.update({ 
      content: '❌ You already have 6 berries planted! Harvest or wait for some to finish.',
      embeds: [],
      components: []
    });
    return;
  }

  const berry = BERRY_DATA[berryType];
  if (!berry) {
    await interaction.update({ content: '❌ Invalid berry type.', embeds: [], components: [] });
    return;
  }

  const usedPlots = existingPlantings.map(p => p.plotNumber);
  let plotNumber = 1;
  while (usedPlots.includes(plotNumber) && plotNumber <= 6) plotNumber++;

  const now = new Date();
  const harvestAt = new Date(now.getTime() + berry.growTime * 60 * 1000);

  // PokeMMO: Planting starts with 2 water droplets automatically
  const planting = await storage.createBerryPlanting({
    userId,
    berryType,
    plotNumber,
    plantedAt: now,
    harvestAt,
    status: 'growing',
    waterCount: 2,
    notified: false
  });

  if (!planting) {
    await interaction.update({ 
      content: '❌ Could not plant berry. All plots may be in use.',
      embeds: [],
      components: []
    });
    return;
  }

  const emojiId = BERRY_EMOJIS[berryType];
  const emoji = emojiId ? `<:${berryType}:${emojiId}>` : '🫐';

  const growHours = Math.floor(berry.growTime / 60);
  const growMins = berry.growTime % 60;
  const growTimeStr = growMins > 0 ? `${growHours}H ${growMins}M` : `${growHours}H`;

  // Calculate first water time based on PokeMMO mechanics
  let firstWaterTime = '';
  if (berry.growTime <= 960) { // 16h berries
    firstWaterTime = 'Water in 7H';
  } else if (berry.growTime <= 1200) { // 20h berries
    firstWaterTime = 'Water in 7H, then again at 12H';
  } else { // 42h+ berries
    firstWaterTime = 'Water in 8H';
  }

  const embed = new EmbedBuilder()
    .setColor(0x2ECC71)
    .setTitle('🌱 Berry Planted!')
    .setDescription(
      `${emoji} **${berry.displayName}** planted in Plot ${plotNumber}!\n\n` +
      `⏰ **Ready in:** ${growTimeStr}\n` +
      `💧 **Starting Water:** 2/5 droplets\n` +
      `💦 **${firstWaterTime}** for bonus yield\n` +
      `🧺 **Base Yield:** ${berry.yield.min}-${berry.yield.max} berries\n\n` +
      `> Watering fills to 5 droplets and increases your harvest!`
    )
    .setThumbnail(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${berry.name.replace('berry', '-berry')}.png`)
    .setFooter({ text: 'PókeStop#2899 • Track your farm here!' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Primary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showWaterSelect(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);
  
  // Filter to plantings that need water (current water level < 5)
  const growingPlantings = plantings.filter(p => p.status === 'growing' && getCurrentWaterLevel(p) < 5);

  if (growingPlantings.length === 0) {
    const embed = new EmbedBuilder()
      .setColor(0x3498DB)
      .setTitle('💧 No Berries to Water')
      .setDescription('You have no growing berries that need watering.\n\n> Plant a berry first, or your berries are fully watered!')
      .setFooter({ text: 'PókeStop#2899' });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.update({ embeds: [embed], components: [row] });
    return;
  }

  const options = growingPlantings.map(planting => {
    const berry = BERRY_DATA[planting.berryType];
    const currentWater = getCurrentWaterLevel(planting);
    return {
      label: `Plot ${planting.plotNumber}: ${berry?.displayName || planting.berryType}`,
      description: `Water Level: ${currentWater}/5 • ${formatTimeRemaining(new Date(planting.harvestAt))}`,
      value: planting.id.toString()
    };
  });

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setAuthor({ name: 'WATER BERRIES', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/fresh-water.png' })
    .setTitle('💧 Select a Berry to Water')
    .setDescription('Watering increases your berry yield!\n\n> Track your watering here - each water adds bonus berries!')
    .setFooter({ text: 'PókeStop#2899' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('berry_water_select')
    .setPlaceholder('Select a berry to water...')
    .addOptions(options);

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

async function waterBerry(interaction: any, plantingId: number) {
  const planting = await storage.getBerryPlanting(plantingId);
  
  if (!planting || planting.userId !== interaction.user.id) {
    await interaction.update({ content: '❌ Berry not found or not yours.', embeds: [], components: [] });
    return;
  }

  // Check current water level after drainage
  const currentWater = getCurrentWaterLevel(planting);
  if (currentWater >= 5) {
    await interaction.update({ content: '❌ This berry is already fully watered (5 droplets)!', embeds: [], components: [] });
    return;
  }

  // PokeMMO: Watering fills to max (5 droplets), not incremental
  await storage.updateBerryPlanting(plantingId, {
    waterCount: 5,
    lastWateredAt: new Date()
  });

  const berry = BERRY_DATA[planting.berryType];
  const emojiId = BERRY_EMOJIS[planting.berryType];
  const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';
  const waterDrops = '💧'.repeat(5);

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('💧 Berry Watered!')
    .setDescription(
      `${emoji} **${berry?.displayName}** in Plot ${planting.plotNumber} watered!\n\n` +
      `**Water Level:** ${waterDrops}\n` +
      `**Current Status:** 5/5 droplets (Maximum)\n\n` +
      `> More watering = more berries at harvest!`
    )
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_water').setLabel('Water Another').setStyle(ButtonStyle.Primary).setEmoji('💧'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Secondary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showRemoveSelect(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);

  if (plantings.length === 0) {
    const embed = new EmbedBuilder()
      .setColor(0xE74C3C)
      .setTitle('🗑️ No Berries to Remove')
      .setDescription('You have no berries planted at the moment.')
      .setFooter({ text: 'PókeStop#2899' });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.update({ embeds: [embed], components: [row] });
    return;
  }

  const options = plantings.map(planting => {
    const berry = BERRY_DATA[planting.berryType];
    return {
      label: `Plot ${planting.plotNumber}: ${berry?.displayName || planting.berryType}`,
      description: `Planted at ${new Date(planting.plantedAt).toLocaleTimeString()}`,
      value: planting.id.toString(),
      emoji: { id: BERRY_EMOJIS[planting.berryType], name: planting.berryType }
    };
  });

  const embed = new EmbedBuilder()
    .setColor(0xE74C3C)
    .setAuthor({ name: 'REMOVE BERRY', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png' })
    .setTitle('🗑️ Select a Berry to Remove')
    .setDescription('Select a berry to remove it from your plot. **Warning: This cannot be undone!**')
    .setFooter({ text: 'PókeStop#2899' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('berry_remove_select')
    .setPlaceholder('Select a berry to remove...')
    .addOptions(options);

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

async function removeBerry(interaction: any, plantingId: number) {
  const planting = await storage.getBerryPlanting(plantingId);
  
  if (!planting || planting.userId !== interaction.user.id) {
    await interaction.update({ content: '❌ Berry not found or not yours.', embeds: [], components: [] });
    return;
  }

  await storage.deleteBerryPlanting(plantingId);

  const berry = BERRY_DATA[planting.berryType];
  const emojiId = BERRY_EMOJIS[planting.berryType];
  const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';

  const embed = new EmbedBuilder()
    .setColor(0xE74C3C)
    .setTitle('🗑️ Berry Removed!')
    .setDescription(
      `${emoji} **${berry?.displayName}** has been removed from Plot ${planting.plotNumber}!\n\n` +
      `> Your plot is now empty and ready for a new seed!`
    )
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_plant').setLabel('Plant More').setStyle(ButtonStyle.Success).setEmoji('🌱'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Secondary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showHarvestSelect(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);
  const now = new Date();
  
  const readyPlantings = plantings.filter(p => new Date(p.harvestAt) <= now);

  if (readyPlantings.length === 0) {
    const embed = new EmbedBuilder()
      .setColor(0xE67E22)
      .setTitle('🧺 No Berries Ready')
      .setDescription('None of your berries are ready for harvest yet.\n\n> Check back when the timer runs out!')
      .setFooter({ text: 'PókeStop#2899' });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.update({ embeds: [embed], components: [row] });
    return;
  }

  const options = readyPlantings.map(planting => {
    const berry = BERRY_DATA[planting.berryType];
    const currentWater = getCurrentWaterLevel(planting);
    return {
      label: `Plot ${planting.plotNumber}: ${berry?.displayName || planting.berryType}`,
      description: `Ready! • Water Level: ${currentWater}/5`,
      value: planting.id.toString(),
      emoji: { id: BERRY_EMOJIS[planting.berryType], name: planting.berryType }
    };
  });

  const embed = new EmbedBuilder()
    .setColor(0xE67E22)
    .setAuthor({ name: 'HARVEST BERRIES', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/oran-berry.png' })
    .setTitle('🧺 Select a Berry to Harvest')
    .setDescription(`You have **${readyPlantings.length}** berries ready!\n\n> Select one to harvest.`)
    .setFooter({ text: 'PókeStop#2899' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('berry_harvest_select')
    .setPlaceholder('Select a berry to harvest...')
    .addOptions(options);

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_harvest_all').setLabel('Harvest All').setStyle(ButtonStyle.Success).setEmoji('🧺'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

async function harvestBerry(interaction: any, plantingId: number) {
  const planting = await storage.getBerryPlanting(plantingId);
  
  if (!planting || planting.userId !== interaction.user.id) {
    await interaction.update({ content: '❌ Berry not found or not yours.', embeds: [], components: [] });
    return;
  }

  const berry = BERRY_DATA[planting.berryType];
  const waterCount = Math.min(getCurrentWaterLevel(planting), 5); // Use current water level after drainage
  // Bonus: each water adds ~0.5-1 extra berry, capped at yield range
  const bonusYield = Math.min(waterCount, berry.yield.max - berry.yield.min);
  const baseYield = Math.floor(Math.random() * (berry.yield.max - berry.yield.min + 1)) + berry.yield.min;
  const totalYield = Math.min(baseYield + bonusYield, berry.yield.max + 2); // Small bonus cap

  await storage.deleteBerryPlanting(plantingId);

  const emojiId = BERRY_EMOJIS[planting.berryType];
  const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';

  const embed = new EmbedBuilder()
    .setColor(0x2ECC71)
    .setTitle('🧺 Berry Harvested!')
    .setDescription(
      `${emoji} **${berry?.displayName}** harvested from Plot ${planting.plotNumber}!\n\n` +
      `**Base Yield:** ${baseYield} berries\n` +
      `**Water Bonus:** +${bonusYield} berries\n` +
      `**Total Yield:** ${totalYield} berries\n\n` +
      `> Great harvest! Plant more to keep your farm going!`
    )
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_plant').setLabel('Plant More').setStyle(ButtonStyle.Success).setEmoji('🌱'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Secondary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function harvestAllBerries(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);
  const now = new Date();
  
  const readyPlantings = plantings.filter(p => new Date(p.harvestAt) <= now);

  if (readyPlantings.length === 0) {
    await interaction.update({ content: '❌ No berries ready to harvest!', embeds: [], components: [] });
    return;
  }

  let totalYield = 0;
  let harvestSummary = '';

  for (const planting of readyPlantings) {
    const berry = BERRY_DATA[planting.berryType];
    const waterCount = getCurrentWaterLevel(planting);
    const bonusYield = Math.floor(waterCount * 0.5);
    const baseYield = Math.floor(Math.random() * (berry.yield.max - berry.yield.min + 1)) + berry.yield.min;
    const plantYield = baseYield + bonusYield;
    totalYield += plantYield;

    const emojiId = BERRY_EMOJIS[planting.berryType];
    const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';
    harvestSummary += `${emoji} ${berry?.displayName}: **${plantYield}** berries\n`;

    await storage.deleteBerryPlanting(planting.id);
  }

  const embed = new EmbedBuilder()
    .setColor(0x2ECC71)
    .setTitle('🧺 All Berries Harvested!')
    .setDescription(
      `**Harvested ${readyPlantings.length} plots!**\n\n` +
      harvestSummary +
      `\n**Total Yield:** ${totalYield} berries\n\n` +
      `> Excellent harvest! Time to plant more!`
    )
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_plant').setLabel('Plant More').setStyle(ButtonStyle.Success).setEmoji('🌱'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Secondary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showBerryInfo(interaction: any) {
  const userId = interaction.user.id;
  const plantings = await storage.getActiveBerryPlantings(userId);

  // If user has planted berries, show those first
  if (plantings.length > 0) {
    const now = new Date();
    const options = plantings.map(planting => {
      const berry = BERRY_DATA[planting.berryType];
      const harvestTime = new Date(planting.harvestAt);
      const isReady = now >= harvestTime;
      const currentWater = getCurrentWaterLevel(planting);
      const statusText = isReady ? 'Ready to harvest!' : `Water Level: ${currentWater}/5`;
      return {
        label: `Plot ${planting.plotNumber}: ${berry?.displayName || planting.berryType}`,
        description: statusText,
        value: `planted_${planting.id}`,
        emoji: { id: BERRY_EMOJIS[planting.berryType], name: planting.berryType }
      };
    });

    const embed = new EmbedBuilder()
      .setColor(0x9B59B6)
      .setAuthor({ name: 'BERRY INFORMATION', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/lum-berry.png' })
      .setTitle('📖 Your Planted Berries')
      .setDescription('Select a planted berry to see detailed information!\n\n> View grow times, effects, yields, and current status.')
      .setFooter({ text: 'PókeStop#2899' });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('berry_info_select')
      .setPlaceholder('Select a planted berry...')
      .addOptions(options);

    const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('berry_encyclopedia').setLabel('Berry Encyclopedia').setStyle(ButtonStyle.Primary).setEmoji('📚'),
      new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.update({ embeds: [embed], components: [row1, row2] });
  } else {
    // No planted berries, show encyclopedia
    await showBerryEncyclopedia(interaction);
  }
}

async function showBerryEncyclopedia(interaction: any) {
  const options = Object.entries(BERRY_DATA).slice(0, 25).map(([key, berry]) => {
    const hours = Math.floor(berry.growTime / 60);
    const mins = berry.growTime % 60;
    const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    return {
      label: berry.displayName,
      description: `${timeStr} • ${berry.effect}`,
      value: key,
      emoji: { id: BERRY_EMOJIS[key], name: key }
    };
  });

  const embed = new EmbedBuilder()
    .setColor(0x9B59B6)
    .setAuthor({ name: 'BERRY ENCYCLOPEDIA', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/lum-berry.png' })
    .setTitle('📚 All Berries')
    .setDescription('Select any berry to see detailed growth information!\n\n> Includes grow times, effects, and yields.')
    .setFooter({ text: 'PókeStop#2899' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('berry_info_select')
    .setPlaceholder('Select a berry for info...')
    .addOptions(options);

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

async function showBerryDetails(interaction: any, berryType: string) {
  const berry = BERRY_DATA[berryType];
  if (!berry) {
    await interaction.update({ content: '❌ Berry not found.', embeds: [], components: [] });
    return;
  }

  const hours = Math.floor(berry.growTime / 60);
  const mins = berry.growTime % 60;
  const growTimeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  const waterHours = Math.floor(berry.waterInterval / 60);
  const waterMins = berry.waterInterval % 60;
  const waterStr = waterHours > 0 ? `${waterHours}h ${waterMins}m` : `${waterMins}m`;

  const emojiId = BERRY_EMOJIS[berryType];
  const emoji = emojiId ? `<:${berryType}:${emojiId}>` : '🫐';

  const embed = new EmbedBuilder()
    .setColor(0x9B59B6)
    .setAuthor({ name: 'BERRY DETAILS', iconURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${berryType.replace('berry', '-berry')}.png` })
    .setTitle(`${emoji} ${berry.displayName}`)
    .setDescription(
      `**Effect:** ${berry.effect}\n\n` +
      `⏱️ **Grow Time:** ${growTimeStr}\n` +
      `💧 **Water Every:** ${waterStr}\n` +
      `🔄 **Max Waters:** ${berry.maxWaters}\n` +
      `🧺 **Base Yield:** ${berry.yield.min}-${berry.yield.max} berries\n\n` +
      `> Watering increases yield by ~0.5 berries per water!`
    )
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_info').setLabel('View Other Berries').setStyle(ButtonStyle.Primary).setEmoji('📖'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back to Farm').setStyle(ButtonStyle.Secondary).setEmoji('🌿')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showPlantedBerryDetails(interaction: any, plantingId: number) {
  const planting = await storage.getBerryPlanting(plantingId);
  
  if (!planting || planting.userId !== interaction.user.id) {
    await interaction.update({ content: '❌ Berry not found or not yours.', embeds: [], components: [] });
    return;
  }

  const berry = BERRY_DATA[planting.berryType];
  if (!berry) {
    await interaction.update({ content: '❌ Berry data not found.', embeds: [], components: [] });
    return;
  }

  const now = new Date();
  const harvestTime = new Date(planting.harvestAt);
  const plantedTime = new Date(planting.plantedAt);
  const isReady = now >= harvestTime;
  const waterCount = Math.min(getCurrentWaterLevel(planting), 5);
  const waterDrops = '💧'.repeat(waterCount) + '⬜'.repeat(5 - waterCount);

  const emojiId = BERRY_EMOJIS[planting.berryType];
  const emoji = emojiId ? `<:${planting.berryType}:${emojiId}>` : '🫐';

  // Calculate time info
  const hours = Math.floor(berry.growTime / 60);
  const mins = berry.growTime % 60;
  const growTimeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  // Calculate expected yield
  const bonusYield = Math.min(waterCount, berry.yield.max - berry.yield.min);
  const minExpected = berry.yield.min + bonusYield;
  const maxExpected = Math.min(berry.yield.max + bonusYield, berry.yield.max + 2);

  // Calculate next water time
  const nextWaterInfo = waterCount < 5 ? getNextWaterTime(planting, berry) : '';
  
  let statusSection = '';
  if (isReady) {
    statusSection = `✅ **Status:** Ready to Harvest!\n`;
  } else {
    statusSection = `🌱 **Status:** Growing\n⏰ **Ready in:** ${formatTimeRemaining(harvestTime)}\n`;
  }

  const embed = new EmbedBuilder()
    .setColor(isReady ? 0x2ECC71 : 0x9B59B6)
    .setAuthor({ name: 'PLANTED BERRY INFO', iconURL: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${planting.berryType.replace('berry', '-berry')}.png` })
    .setTitle(`${emoji} ${berry.displayName} - Plot ${planting.plotNumber}`)
    .setDescription(
      `**Effect:** ${berry.effect}\n\n` +
      statusSection +
      `📅 **Planted:** <t:${Math.floor(plantedTime.getTime() / 1000)}:R>\n` +
      `💧 **Water Progress:** ${waterDrops} (${waterCount}/5)${nextWaterInfo}\n\n` +
      `📊 **Berry Stats:**\n` +
      `• Total Grow Time: ${growTimeStr}\n` +
      `• Base Yield: ${berry.yield.min}-${berry.yield.max} berries\n` +
      `• Expected Yield: ${minExpected}-${maxExpected} berries\n\n` +
      `> ${waterCount < 5 ? 'Water more to increase your yield!' : 'Fully watered - maximum yield bonus!'}`
    )
    .setThumbnail(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${planting.berryType.replace('berry', '-berry')}.png`)
    .setFooter({ text: 'PókeStop#2899' });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('berry_water').setLabel('Water').setStyle(ButtonStyle.Primary).setEmoji('💧').setDisabled(waterCount >= 5),
    new ButtonBuilder().setCustomId('berry_harvest').setLabel('Harvest').setStyle(ButtonStyle.Success).setEmoji('🧺').setDisabled(!isReady),
    new ButtonBuilder().setCustomId('berry_info').setLabel('View Other Berries').setStyle(ButtonStyle.Secondary).setEmoji('📖'),
    new ButtonBuilder().setCustomId('berry_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

async function showPokemonSearchModal(interaction: any) {
  const modal = new ModalBuilder()
    .setCustomId('pokemon_search_modal')
    .setTitle('🔍 Pokemon Search');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId('pokemon_name')
        .setLabel('Pokemon Name')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., Pikachu, Charizard, Gyarados')
        .setRequired(true)
    )
  );

  await interaction.showModal(modal);
}

// Pokemon info from modal (needs reply, not update)
async function showPokemonInfoFromModal(interaction: any, pokemonName: string) {
  try {
    await interaction.deferReply({ ephemeral: true });
    
    const name = pokemonName.toLowerCase().trim();
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!response.ok) {
      await interaction.editReply({ content: `❌ Pokemon "${pokemonName}" not found.` });
      return;
    }
    
    const pokemon = await response.json();
    const speciesRes = await fetch(pokemon.species.url);
    const species = await speciesRes.json();

    const displayName = capitalize(pokemon.name);

    // Get egg groups - properly capitalized
    const eggGroups = species.egg_groups.map((eg: any) => capitalize(eg.name)).join(', ');
    
    // Get abilities - properly capitalized
    const abilities = pokemon.abilities.map((a: any) => capitalize(a.ability.name)).join(', ');
    
    // Get types with proper capitalization
    const typeEmojis: Record<string, string> = {
      normal: '⬜', fire: '🔥', water: '💧', grass: '🌿', electric: '⚡',
      ice: '❄️', fighting: '👊', poison: '☠️', ground: '🌍', flying: '🪽',
      psychic: '🔮', bug: '🐛', rock: '🪨', ghost: '👻', dragon: '🐲',
      dark: '🌑', steel: '⚙️', fairy: '🧚'
    };
    const typeDisplay = pokemon.types.map((t: any) => `${typeEmojis[t.type.name] || ''} ${capitalize(t.type.name)}`).join(' | ');

    // Get EV yield with proper capitalization
    const evYield = pokemon.stats
      .filter((s: any) => s.effort > 0)
      .map((s: any) => `+${s.effort} ${capitalize(s.stat.name)}`)
      .join(', ') || 'None';

    // Get held items - properly capitalized
    const heldItems = pokemon.held_items.length > 0 
      ? pokemon.held_items.slice(0, 3).map((i: any) => capitalize(i.item.name)).join(', ')
      : 'None';

    // Animated sprite
    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0x3498DB)
      .setAuthor({ name: 'POKEMMO POKEMON INFO', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
      .setTitle(`#${pokemon.id} ${displayName}`)
      .setThumbnail(sprite)
      .addFields(
        { name: '📋 Type', value: typeDisplay, inline: true },
        { name: '🥚 Egg Groups', value: eggGroups || 'Unknown', inline: true },
        { name: '✨ Abilities', value: abilities, inline: false },
        { name: '🎒 Held Items', value: heldItems, inline: true },
        { name: '📊 EV Yield', value: evYield, inline: true },
        { name: '🎯 Base Catch Rate', value: `${species.capture_rate}/255`, inline: true }
      )
      .setFooter({ text: `Height: ${pokemon.height/10}m | Weight: ${pokemon.weight/10}kg` })
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_moves_${name}`).setLabel('Moves').setStyle(ButtonStyle.Primary).setEmoji('⚔️'),
      new ButtonBuilder().setCustomId(`pokemon_locations_${name}_0`).setLabel('Locations').setStyle(ButtonStyle.Primary).setEmoji('📍'),
      new ButtonBuilder().setCustomId(`pokemon_stats_${name}`).setLabel('Base Stats').setStyle(ButtonStyle.Primary).setEmoji('📊'),
      new ButtonBuilder().setCustomId(`pokemon_catch_${name}`).setLabel('Catch Rates').setStyle(ButtonStyle.Primary).setEmoji('🎯')
    );
    
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('dashboard_back').setLabel('Back to Dashboard').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.editReply({ embeds: [embed], components: [row, row2] });
  } catch (err) {
    console.error('Pokemon fetch error:', err);
    await interaction.editReply({ content: '❌ Error fetching Pokemon data.' });
  }
}

// Helper to capitalize words properly
function capitalize(str: string): string {
  return str.split(/[\s-]/).map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
}

async function showPokemonInfo(interaction: any, pokemonName: string) {
  try {
    const name = pokemonName.toLowerCase().trim();
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!response.ok) {
      await interaction.reply({ content: `❌ Pokemon "${pokemonName}" not found.`, ephemeral: true });
      return;
    }
    
    const pokemon = await response.json();
    const speciesRes = await fetch(pokemon.species.url);
    const species = await speciesRes.json();

    const displayName = capitalize(pokemon.name);

    // Get egg groups - properly capitalized
    const eggGroups = species.egg_groups.map((eg: any) => capitalize(eg.name)).join(', ');
    
    // Get abilities - properly capitalized
    const abilities = pokemon.abilities.map((a: any) => capitalize(a.ability.name)).join(', ');
    
    // Get types with proper capitalization
    const typeEmojis: Record<string, string> = {
      normal: '⬜', fire: '🔥', water: '💧', grass: '🌿', electric: '⚡',
      ice: '❄️', fighting: '👊', poison: '☠️', ground: '🌍', flying: '🪽',
      psychic: '🔮', bug: '🐛', rock: '🪨', ghost: '👻', dragon: '🐲',
      dark: '🌑', steel: '⚙️', fairy: '🧚'
    };
    const typeDisplay = pokemon.types.map((t: any) => `${typeEmojis[t.type.name] || ''} ${capitalize(t.type.name)}`).join(' | ');

    // Get EV yield with proper capitalization
    const evYield = pokemon.stats
      .filter((s: any) => s.effort > 0)
      .map((s: any) => `+${s.effort} ${capitalize(s.stat.name)}`)
      .join(', ') || 'None';

    // Get held items - properly capitalized
    const heldItems = pokemon.held_items.length > 0 
      ? pokemon.held_items.slice(0, 3).map((i: any) => capitalize(i.item.name)).join(', ')
      : 'None';

    // Animated sprite
    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0x3498DB)
      .setAuthor({ name: 'POKEMMO POKEMON INFO', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
      .setTitle(`#${pokemon.id} ${displayName}`)
      .setThumbnail(sprite)
      .addFields(
        { name: '📋 Type', value: typeDisplay, inline: true },
        { name: '🥚 Egg Groups', value: eggGroups || 'Unknown', inline: true },
        { name: '✨ Abilities', value: abilities, inline: false },
        { name: '🎒 Held Items', value: heldItems, inline: true },
        { name: '📊 EV Yield', value: evYield, inline: true },
        { name: '🎯 Base Catch Rate', value: `${species.capture_rate}/255`, inline: true }
      )
      .setFooter({ text: `Height: ${pokemon.height/10}m | Weight: ${pokemon.weight/10}kg` })
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_moves_${name}`).setLabel('Moves').setStyle(ButtonStyle.Primary).setEmoji('⚔️'),
      new ButtonBuilder().setCustomId(`pokemon_locations_${name}_0`).setLabel('Locations').setStyle(ButtonStyle.Primary).setEmoji('📍'),
      new ButtonBuilder().setCustomId(`pokemon_stats_${name}`).setLabel('Base Stats').setStyle(ButtonStyle.Primary).setEmoji('📊'),
      new ButtonBuilder().setCustomId(`pokemon_catch_${name}`).setLabel('Catch Rates').setStyle(ButtonStyle.Primary).setEmoji('🎯')
    );

    if (interaction.replied || interaction.deferred) {
      await interaction.editReply({ embeds: [embed], components: [row] });
    } else {
      await interaction.update({ embeds: [embed], components: [row] });
    }
  } catch (err) {
    console.error('Pokemon fetch error:', err);
    if (interaction.replied || interaction.deferred) {
      await interaction.editReply({ content: '❌ Error fetching Pokemon data.' });
    } else {
      await interaction.reply({ content: '❌ Error fetching Pokemon data.', ephemeral: true });
    }
  }
}

async function showPokemonMoves(interaction: any) {
  const pokemonName = interaction.customId.replace('pokemon_moves_', '');
  
  try {
    await interaction.deferUpdate();
    
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    const pokemon = await response.json();

    // Get moves organized by method
    const levelMoves: { level: number; name: string }[] = [];
    const tmMoves: string[] = [];
    const eggMoves: string[] = [];

    for (const move of pokemon.moves.slice(0, 50)) {
      const versionDetails = move.version_group_details.find((v: any) => 
        v.version_group.name === 'black-white' || v.version_group.name === 'heartgold-soulsilver'
      );
      
      if (versionDetails) {
        const moveName = move.move.name.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        if (versionDetails.move_learn_method.name === 'level-up') {
          levelMoves.push({ level: versionDetails.level_learned_at, name: moveName });
        } else if (versionDetails.move_learn_method.name === 'machine') {
          tmMoves.push(moveName);
        } else if (versionDetails.move_learn_method.name === 'egg') {
          eggMoves.push(moveName);
        }
      }
    }

    // Sort level moves by level
    levelMoves.sort((a: any, b: any) => a.level - b.level);

    let description = '';
    if (levelMoves.length > 0) {
      description += '**📚 Level Up Moves**\n';
      const levelMoveLines = levelMoves.slice(0, 15).map((m: any) => `\`Lv ${m.level.toString().padStart(2, '0')}\` ${m.name}`);
      description += levelMoveLines.join('\n') + '\n\n';
    }
    if (tmMoves.length > 0) {
      description += '**💿 TM/HM Moves**\n';
      description += tmMoves.slice(0, 15).map(m => `\`TM\` ${m}`).join(' | ') + '\n\n';
    }
    if (eggMoves.length > 0) {
      description += '**🥚 Egg Moves**\n';
      description += eggMoves.slice(0, 10).join(' | ');
    }

    if (!description) description = 'No move data available for this Pokemon.';

    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0xE74C3C)
      .setAuthor({ name: 'POKEMON MOVES', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/tm-normal.png' })
      .setTitle(`⚔️ ${pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1)} Moveset`)
      .setDescription(description)
      .setThumbnail(sprite)
      .setFooter({ text: 'Showing first 15 moves per category' });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_back_${pokemonName}`).setLabel('Back to Info').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.editReply({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error('Moves fetch error:', err);
  }
}

// PokeMMO region detection from location names
function detectRegion(locationName: string): string {
  const lower = locationName.toLowerCase();
  // Kanto locations
  if (lower.includes('kanto') || lower.includes('viridian') || lower.includes('pewter') || 
      lower.includes('cerulean') || lower.includes('vermilion') || lower.includes('lavender') ||
      lower.includes('celadon') || lower.includes('fuchsia') || lower.includes('saffron') ||
      lower.includes('cinnabar') || lower.includes('pallet')) return 'Kanto';
  // Johto locations
  if (lower.includes('johto') || lower.includes('olivine') || lower.includes('ecruteak') ||
      lower.includes('goldenrod') || lower.includes('azalea') || lower.includes('violet') ||
      lower.includes('blackthorn') || lower.includes('mahogany') || lower.includes('cianwood')) return 'Johto';
  // Hoenn locations
  if (lower.includes('hoenn') || lower.includes('petalburg') || lower.includes('rustboro') ||
      lower.includes('dewford') || lower.includes('slateport') || lower.includes('mauville') ||
      lower.includes('lavaridge') || lower.includes('fortree') || lower.includes('lilycove') ||
      lower.includes('mossdeep') || lower.includes('sootopolis') || lower.includes('ever-grande')) return 'Hoenn';
  // Sinnoh locations
  if (lower.includes('sinnoh') || lower.includes('twinleaf') || lower.includes('sandgem') ||
      lower.includes('jubilife') || lower.includes('oreburgh') || lower.includes('floaroma') ||
      lower.includes('eterna') || lower.includes('hearthome') || lower.includes('veilstone') ||
      lower.includes('pastoria') || lower.includes('celestic') || lower.includes('canalave') ||
      lower.includes('snowpoint') || lower.includes('sunyshore')) return 'Sinnoh';
  // Unova locations
  if (lower.includes('unova') || lower.includes('nuvema') || lower.includes('accumula') ||
      lower.includes('striaton') || lower.includes('nacrene') || lower.includes('castelia') ||
      lower.includes('nimbasa') || lower.includes('driftveil') || lower.includes('mistralton') ||
      lower.includes('icirrus') || lower.includes('opelucid') || lower.includes('lacunosa') ||
      lower.includes('undella') || lower.includes('black-city') || lower.includes('white-forest')) return 'Unova';
  return 'Unknown';
}

async function showPokemonLocations(interaction: any) {
  // Parse pokemonName and page from customId
  const parts = interaction.customId.replace('pokemon_locations_', '').split('_');
  const page = parseInt(parts.pop() || '0') || 0;
  const pokemonName = parts.join('_');
  
  try {
    await interaction.deferUpdate();
    
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}/encounters`);
    const encounters = await response.json();

    const displayName = capitalize(pokemonName);
    const ITEMS_PER_PAGE = 8;
    const totalPages = Math.ceil(encounters.length / ITEMS_PER_PAGE);
    const currentPage = Math.min(page, totalPages - 1);
    
    let description = '';
    
    if (encounters.length > 0) {
      const startIdx = currentPage * ITEMS_PER_PAGE;
      const pageEncounters = encounters.slice(startIdx, startIdx + ITEMS_PER_PAGE);
      
      for (const e of pageEncounters) {
        const locationRaw = e.location_area.name.replace(/-/g, ' ');
        const location = capitalize(locationRaw);
        const region = detectRegion(locationRaw);
        description += `📍 **${location}**\n`;
        description += `   🌍 ${region}\n\n`;
      }
      
      if (totalPages > 1) {
        description += `\n*Page ${currentPage + 1} of ${totalPages}*`;
      }
    } else {
      description = '> This Pokemon cannot be found in the wild in PokeMMO.\n> It may be obtained through evolution, breeding, or special events.';
    }

    const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    const pokemon = await pokemonRes.json();
    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0x2ECC71)
      .setAuthor({ name: 'POKEMMO LOCATIONS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/town-map.png' })
      .setTitle(`📍 ${displayName} Locations`)
      .setDescription(description)
      .setThumbnail(sprite)
      .setFooter({ text: 'Location data from PokeAPI' });

    const buttons: ButtonBuilder[] = [];
    
    // Back button always first
    buttons.push(new ButtonBuilder().setCustomId(`pokemon_back_${pokemonName}`).setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️'));
    
    // Pagination buttons
    if (totalPages > 1) {
      if (currentPage > 0) {
        buttons.push(new ButtonBuilder().setCustomId(`pokemon_locations_${pokemonName}_${currentPage - 1}`).setLabel('Previous').setStyle(ButtonStyle.Primary).setEmoji('◀️'));
      }
      if (currentPage < totalPages - 1) {
        buttons.push(new ButtonBuilder().setCustomId(`pokemon_locations_${pokemonName}_${currentPage + 1}`).setLabel('Next').setStyle(ButtonStyle.Primary).setEmoji('▶️'));
      }
    }

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

    await interaction.editReply({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error('Locations fetch error:', err);
  }
}

async function showPokemonStats(interaction: any) {
  const pokemonName = interaction.customId.replace('pokemon_stats_', '');
  
  try {
    await interaction.deferUpdate();
    
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    const pokemon = await response.json();

    const statEmojis: Record<string, string> = {
      'hp': '❤️', 'attack': '⚔️', 'defense': '🛡️',
      'special-attack': '✨', 'special-defense': '💫', 'speed': '💨'
    };

    let description = '';
    let total = 0;
    
    for (const stat of pokemon.stats) {
      const statName = stat.stat.name;
      const value = stat.base_stat;
      total += value;
      const bar = '█'.repeat(Math.floor(value / 15)) + '░'.repeat(Math.max(0, 10 - Math.floor(value / 15)));
      description += `${statEmojis[statName] || '📊'} **${statName.replace('-', ' ').toUpperCase()}**\n`;
      description += `\`${bar}\` **${value}**\n\n`;
    }

    description += `━━━━━━━━━━━━━━━━\n**📈 Base Stat Total: ${total}**`;

    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0x9B59B6)
      .setAuthor({ name: 'BASE STATS', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/protein.png' })
      .setTitle(`📊 ${pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1)} Stats`)
      .setDescription(description)
      .setThumbnail(sprite)
      .setFooter({ text: 'Base stats before EVs/IVs/Nature' });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_back_${pokemonName}`).setLabel('Back to Info').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.editReply({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error('Stats fetch error:', err);
  }
}

const POKEBALL_DATA: Record<string, { name: string; rate: number; sprite: string; description: string; emojiId?: string; emojiName?: string; fallbackEmoji: string }> = {
  'poke': { name: 'Poke Ball', rate: 1.0, sprite: 'poke-ball', description: 'Standard catch rate (1x)', emojiId: '1460498199918809265', emojiName: 'pokeball', fallbackEmoji: '🔴' },
  'great': { name: 'Great Ball', rate: 1.5, sprite: 'great-ball', description: 'Better catch rate (1.5x)', emojiId: '1460498215181746196', emojiName: 'greatball', fallbackEmoji: '🔵' },
  'ultra': { name: 'Ultra Ball', rate: 2.0, sprite: 'ultra-ball', description: 'High catch rate (2x)', emojiId: '1460498213705617553', emojiName: 'ultraball', fallbackEmoji: '🟡' },
  'timer': { name: 'Timer Ball', rate: 4.0, sprite: 'timer-ball', description: 'Max at turn 10+ (4x)', emojiId: '1460498202087133284', emojiName: 'timerball', fallbackEmoji: '⏱️' },
  'dusk': { name: 'Dusk Ball', rate: 3.5, sprite: 'dusk-ball', description: 'Cave/Night bonus (3.5x)', emojiId: '1460498787687469106', emojiName: 'duskball', fallbackEmoji: '🌙' },
  'net': { name: 'Net Ball', rate: 3.5, sprite: 'net-ball', description: 'Bug/Water types (3.5x)', emojiId: '1460498198178037876', emojiName: 'netball', fallbackEmoji: '🕸️' },
  'repeat': { name: 'Repeat Ball', rate: 3.5, sprite: 'repeat-ball', description: 'Caught before (3.5x)', emojiId: '1460498196269764793', emojiName: 'repeatball', fallbackEmoji: '🔁' },
  'quick': { name: 'Quick Ball', rate: 5.0, sprite: 'quick-ball', description: 'Turn 1 only (5x)', emojiId: '1460498210039795886', emojiName: 'quickball', fallbackEmoji: '⚡' },
  'nest': { name: 'Nest Ball', rate: 3.0, sprite: 'nest-ball', description: 'Low level Pokemon (3x)', emojiId: '1460498207707762876', emojiName: '5_', fallbackEmoji: '🪺' },
  'dive': { name: 'Dive Ball', rate: 3.5, sprite: 'dive-ball', description: 'Surfing/Fishing (3.5x)', emojiId: '1460498206050750547', emojiName: 'diveball', fallbackEmoji: '🌊' },
  'luxury': { name: 'Luxury Ball', rate: 1.0, sprite: 'luxury-ball', description: 'Friendship boost (1x)', emojiId: '1460498193346199606', emojiName: 'luxuryball', fallbackEmoji: '✨' },
  'master': { name: 'Master Ball', rate: 255, sprite: 'master-ball', description: 'Guaranteed catch (100%)', emojiId: '1460498211944009748', emojiName: 'masterball', fallbackEmoji: '🟣' }
};

const STAT_EMOJIS: Record<string, string> = {
  'attack': '1460512406806462660',
  'defence': '1460512404508119051',
  'spattack': '1460512401433821274',
  'spdef': '1460512399290536008',
  'speed': '1460512397784780841',
  'accuracy': '1460512408563875882',
  'rarecandy': '1460512409944064159',
  'hm': '1460513703416823848',
  'tm': '1460513856928350280',
  'expshare': '1460514675056705597'
};

const BERRY_EMOJIS: Record<string, string> = {
  'cheriberry': '1460520753047797981',
  'chestoberry': '1460521222369574943',
  'pechaberry': '1460521288522010654',
  'rawstberry': '1460521362836815975',
  'aspearberry': '1460521432235901054',
  'leppaberry': '1460521611047338098',
  'oranberry': '1460521715590369326',
  'persimberry': '1460521849661427775',
  'lumberry': '1460521925561417739',
  'sitrusberry': '1460521999037104214',
  'figyberry': '1460522181057449994',
  'wikiberry': '1460522261005074502',
  'magoberry': '1460522337790197999',
  'aguavberry': '1460522409764458653',
  'lapapaberry': '1460522474633691242',
  'razzberry': '1460522593949057146',
  'blukberry': '1460522724073148458',
  'nanabberry': '1460522816842633349',
  'wepearberry': '1460522912426496094',
  'pinapberry': '1460523014440353833',
  'pomegberry': '1460523071093080231',
  'kelpsyberry': '1460523133533687848',
  'qualotberry': '1460523214491881546',
  'hondewberry': '1460523293969875089',
  'grepaberry': '1460523356100235404',
  'tamatoberry': '1460523451831025826',
  'cornnberry': '1460523525625483389',
  'magostberry': '1460523598560231496',
  'rabutaberry': '1460523680781041729',
  'nomelberry': '1460523773605318802',
  'spelonberry': '1460523830870278357',
  'pamtreberry': '1460523899308609640',
  'watmelberry': '1460524005600792678',
  'durinberry': '1460524073191997542',
  'belueberry': '1460524146105516063',
  'occaberry': '1460524220965585133',
  'passhoberry': '1460524424179617877',
  'wacanberry': '1460524490499948628',
  'rindoberry': '1460524602554974249',
  'yacheberry': '1460524680137015390',
  'chopleberry': '1460524736315523166',
  'kebiaberry': '1460524801151209523',
  'shucaberry': '1460524884785369223',
  'cobaberry': '1460524954696290389',
  'payapaberry': '1460525039328694425',
  'tangaberry': '1460525096799309928',
  'chartiberry': '1460525161471021107',
  'kasibberry': '1460525230962511883',
  'habanberry': '1460525298595664061',
  'colburberry': '1460525362512400456',
  'babiriberry': '1460525425779409019',
  'chilanberry': '1460525537125601302',
  'liechiberry': '1460525609183871118',
  'ganlonberry': '1460525678687420552',
  'salacberry': '1460525745838231717',
  'petayaberry': '1460525813928693925',
  'apicotberry': '1460525899966316596',
  'lansatberry': '1460525966206963786',
  'starfberry': '1460526029067128896',
  'enigmaberry': '1460526102337556553',
  'micleberry': '1460526207723376660',
  'custapberry': '1460526271812599878',
  'jabocaberry': '1460526335574409402',
  'rowapberry': '1460526473214427328',
  'roseliberry': '1460526544840691876',
  'keeberry': '1460526617410666659',
  'marangaberry': '1460526678739648575',
  'hopoberry': '1460526754618671155'
};

// Berry growth data (times in minutes based on PokeMMO Wiki - pokemmo.fandom.com/wiki/Berries)
// Water system: 5 droplets max, drains over ~7 hours, water every 10-11 hours for best yield
interface BerryInfo {
  name: string;
  displayName: string;
  growTime: number; // Total grow time in minutes (from wiki hours * 60)
  maxWaters: number; // Max water droplets (5 for all berries)
  yield: { min: number; max: number }; // Berry yield range from wiki
  effect: string;
}

const BERRY_DATA: Record<string, BerryInfo> = {
  // Status cure berries - 16 hours, yield 3-6
  'cheriberry': { name: 'cheriberry', displayName: 'Cheri Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Paralysis' },
  'chestoberry': { name: 'chestoberry', displayName: 'Chesto Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Sleep' },
  'pechaberry': { name: 'pechaberry', displayName: 'Pecha Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Poison' },
  'rawstberry': { name: 'rawstberry', displayName: 'Rawst Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Burn' },
  'aspearberry': { name: 'aspearberry', displayName: 'Aspear Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Freeze' },
  'oranberry': { name: 'oranberry', displayName: 'Oran Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Restores 10 HP' },
  'persimberry': { name: 'persimberry', displayName: 'Persim Berry', growTime: 960, maxWaters: 5, yield: { min: 3, max: 6 }, effect: 'Cures Confusion' },
  // Leppa - 20 hours, yield 5-7
  'leppaberry': { name: 'leppaberry', displayName: 'Leppa Berry', growTime: 1200, maxWaters: 5, yield: { min: 5, max: 7 }, effect: 'Restores 10 PP' },
  // HP restore berries - 20 hours, yield 4-7
  'figyberry': { name: 'figyberry', displayName: 'Figy Berry', growTime: 1200, maxWaters: 5, yield: { min: 4, max: 7 }, effect: 'Restores 1/2 HP' },
  'wikiberry': { name: 'wikiberry', displayName: 'Wiki Berry', growTime: 1200, maxWaters: 5, yield: { min: 4, max: 7 }, effect: 'Restores 1/2 HP' },
  'magoberry': { name: 'magoberry', displayName: 'Mago Berry', growTime: 1200, maxWaters: 5, yield: { min: 4, max: 7 }, effect: 'Restores 1/2 HP' },
  'aguavberry': { name: 'aguavberry', displayName: 'Aguav Berry', growTime: 1200, maxWaters: 5, yield: { min: 4, max: 7 }, effect: 'Restores 1/2 HP' },
  'iapapaberry': { name: 'iapapaberry', displayName: 'Iapapa Berry', growTime: 1200, maxWaters: 5, yield: { min: 4, max: 7 }, effect: 'Restores 1/2 HP' },
  // Lum/Sitrus - 44 hours, yield 7-10
  'lumberry': { name: 'lumberry', displayName: 'Lum Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 10 }, effect: 'Cures All Status' },
  'sitrusberry': { name: 'sitrusberry', displayName: 'Sitrus Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 10 }, effect: 'Restores 1/4 HP' },
  // EV berries - 44 hours, yield 7-9
  'pomegberry': { name: 'pomegberry', displayName: 'Pomeg Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers HP EVs by 10' },
  'kelpsyberry': { name: 'kelpsyberry', displayName: 'Kelpsy Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers Attack EVs by 10' },
  'qualotberry': { name: 'qualotberry', displayName: 'Qualot Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers Defense EVs by 10' },
  'hondewberry': { name: 'hondewberry', displayName: 'Hondew Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers Sp. Atk EVs by 10' },
  'grepaberry': { name: 'grepaberry', displayName: 'Grepa Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers Sp. Def EVs by 10' },
  'tamatoberry': { name: 'tamatoberry', displayName: 'Tamato Berry', growTime: 2640, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Lowers Speed EVs by 10' },
  // Type-resist berries - 42 hours, yield 7-9
  'occaberry': { name: 'occaberry', displayName: 'Occa Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Fire' },
  'passhoberry': { name: 'passhoberry', displayName: 'Passho Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Water' },
  'wacanberry': { name: 'wacanberry', displayName: 'Wacan Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Electric' },
  'rindoberry': { name: 'rindoberry', displayName: 'Rindo Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Grass' },
  'yacheberry': { name: 'yacheberry', displayName: 'Yache Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Ice' },
  'chopleberry': { name: 'chopleberry', displayName: 'Chople Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Fighting' },
  'kebiaberry': { name: 'kebiaberry', displayName: 'Kebia Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Poison' },
  'shucaberry': { name: 'shucaberry', displayName: 'Shuca Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Ground' },
  'cobaberry': { name: 'cobaberry', displayName: 'Coba Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Flying' },
  'payapaberry': { name: 'payapaberry', displayName: 'Payapa Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Psychic' },
  'tangaberry': { name: 'tangaberry', displayName: 'Tanga Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Bug' },
  'chartiberry': { name: 'chartiberry', displayName: 'Charti Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Rock' },
  'kasibberry': { name: 'kasibberry', displayName: 'Kasib Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Ghost' },
  'habanberry': { name: 'habanberry', displayName: 'Haban Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Dragon' },
  'colburberry': { name: 'colburberry', displayName: 'Colbur Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Dark' },
  'babiriberry': { name: 'babiriberry', displayName: 'Babiri Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Super-Effective Steel' },
  'chilanberry': { name: 'chilanberry', displayName: 'Chilan Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: 'Weakens Normal-type' },
  // Stat boost berries - 42 hours
  'liechiberry': { name: 'liechiberry', displayName: 'Liechi Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+1 Attack when HP low' },
  'ganlonberry': { name: 'ganlonberry', displayName: 'Ganlon Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+1 Defense when HP low' },
  'salacberry': { name: 'salacberry', displayName: 'Salac Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+1 Speed when HP low' },
  'petayberry': { name: 'petayberry', displayName: 'Petaya Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+1 Sp. Atk when HP low' },
  'apicotberry': { name: 'apicotberry', displayName: 'Apicot Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+1 Sp. Def when HP low' },
  'lansatberry': { name: 'lansatberry', displayName: 'Lansat Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+Crit ratio when HP low' },
  'starfberry': { name: 'starfberry', displayName: 'Starf Berry', growTime: 2520, maxWaters: 5, yield: { min: 7, max: 9 }, effect: '+2 Random stat when HP low' },
};

function getPokeballEmoji(guild: any, ball: any): string | { id: string; name: string } {
  // If we have a hardcoded ID, use it directly (this is most reliable)
  if (ball.emojiId) {
    return { id: ball.emojiId, name: ball.emojiName || ball.name.replace(/\s+/g, '').toLowerCase() };
  }

  // Check global application emojis cache
  if (guild?.client?.application?.emojis?.cache) {
    const appEmoji = guild.client.application.emojis.cache.find((e: any) => 
      e.name?.toLowerCase() === ball.emojiName?.toLowerCase()
    );
    if (appEmoji) return { id: appEmoji.id, name: appEmoji.name };
  }

  // Fallback to guild emojis cache
  if (guild?.emojis?.cache) {
    const customEmoji = guild.emojis.cache.find((e: any) => 
      e.name?.toLowerCase() === ball.emojiName?.toLowerCase()
    );
    if (customEmoji) return { id: customEmoji.id, name: customEmoji.name };
  }

  return ball.fallbackEmoji;
}

async function showPokemonCatchRates(interaction: any) {
  const pokemonName = interaction.customId.replace('pokemon_catch_', '');
  
  try {
    await interaction.deferUpdate();
    
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    const pokemon = await response.json();
    
    const speciesRes = await fetch(pokemon.species.url);
    const species = await speciesRes.json();
    
    const captureRate = species.capture_rate;
    const maxHP = pokemon.stats.find((s: any) => s.stat.name === 'hp')?.base_stat || 100;

    const displayName = capitalize(pokemonName);
    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;

    const embed = new EmbedBuilder()
      .setColor(0xE67E22)
      .setAuthor({ name: 'POKEMMO CATCH RATES', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png' })
      .setTitle(`🎯 ${displayName} Catch Rates`)
      .setDescription(
        `**Base Capture Rate:** ${captureRate}/255\n` +
        `**Base HP:** ${maxHP}\n\n` +
        `> Select a Poke Ball below to see detailed catch rates!`
      )
      .setThumbnail(sprite)
      .setFooter({ text: 'PókeStop#2899' });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`pokeball_select_${pokemonName}`)
      .setPlaceholder('Select a Poke Ball...')
      .addOptions(
        Object.entries(POKEBALL_DATA).map(([key, ball]) => ({
          label: ball.name,
          description: ball.description,
          value: key,
          emoji: getPokeballEmoji(interaction.guild, ball)
        }))
      );

    const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_back_${pokemonName}`).setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.editReply({ embeds: [embed], components: [row1, row2] });
  } catch (err) {
    console.error('Catch rates fetch error:', err);
  }
}

async function showPokemonCatchRatesWithBall(interaction: any, pokemonName: string, ballType: string) {
  try {
    await interaction.deferUpdate();
    
    const ball = POKEBALL_DATA[ballType];
    if (!ball) {
      await interaction.editReply({ content: '❌ Invalid ball type.' });
      return;
    }

    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    const pokemon = await response.json();
    
    const speciesRes = await fetch(pokemon.species.url);
    const species = await speciesRes.json();
    
    const captureRate = species.capture_rate;
    const maxHP = pokemon.stats.find((s: any) => s.stat.name === 'hp')?.base_stat || 100;
    
    const calculateCatchRate = (ballRate: number, hpPercent: number, statusBonus: number) => {
      const currentHP = Math.max(1, Math.floor(maxHP * hpPercent));
      const a = ((3 * maxHP - 2 * currentHP) * captureRate * ballRate * statusBonus) / (3 * maxHP);
      const probability = Math.min(100, Math.round((a / 255) * 100 * 1.5));
      return Math.min(100, probability);
    };

    const displayName = capitalize(pokemonName);
    const sprite = pokemon.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
      || pokemon.sprites.front_default;
    const ballSprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${ball.sprite}.png`;

    const scenarios = [
      { name: 'Full HP, No Status', hp: 1.0, status: 1.0 },
      { name: 'Full HP, Asleep/Frozen', hp: 1.0, status: 2.5 },
      { name: 'Full HP, Para/Burn/Poison', hp: 1.0, status: 1.5 },
      { name: '50% HP, No Status', hp: 0.5, status: 1.0 },
      { name: '50% HP, Asleep/Frozen', hp: 0.5, status: 2.5 },
      { name: '1 HP, No Status', hp: 0.01, status: 1.0 },
      { name: '1 HP, Asleep/Frozen', hp: 0.01, status: 2.5 }
    ];

    let description = `**Pokemon:** ${displayName}\n`;
    description += `**Using:** ${ball.name} (${ball.rate}x)\n`;
    description += `**Base Rate:** ${captureRate}/255 | **HP:** ${maxHP}\n\n`;

    for (const scenario of scenarios) {
      const chance = calculateCatchRate(ball.rate, scenario.hp, scenario.status);
      const bar = '█'.repeat(Math.floor(chance / 10)) + '░'.repeat(10 - Math.floor(chance / 10));
      description += `**${scenario.name}**\n${bar} **${chance}%**\n`;
    }

    description += '\n> Sleep/Freeze = 2.5x | Para/Burn/Poison = 1.5x';

    const embed = new EmbedBuilder()
      .setColor(0xE67E22)
      .setAuthor({ name: `${displayName.toUpperCase()} CATCH RATES`, iconURL: sprite })
      .setTitle(`🎯 ${ball.name}`)
      .setDescription(description)
      .setThumbnail(ballSprite)
      .setFooter({ text: `${ball.description} • PókeStop#2899` });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`pokeball_select_${pokemonName}`)
      .setPlaceholder('Select a Poke Ball...')
      .addOptions(
        Object.entries(POKEBALL_DATA).map(([key, b]) => ({
          label: b.name,
          description: b.description,
          value: key,
          emoji: getPokeballEmoji(interaction.guild, b),
          default: key === ballType
        }))
      );

    const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`pokemon_back_${pokemonName}`).setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️')
    );

    await interaction.editReply({ embeds: [embed], components: [row1, row2] });
  } catch (err) {
    console.error('Catch rates with ball fetch error:', err);
  }
}

async function handlePhenoBack(interaction: any) {
  const embed = new EmbedBuilder()
    .setColor(0xA55EEA)
    .setAuthor({ name: 'PHENOMENON REPORT', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
    .setTitle('✨ What type of phenomenon?')
    .setDescription('Select the type of phenomenon you found:')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/531.gif')
    .setFooter({ text: 'Step 1 of 2' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('pheno_type_select')
    .setPlaceholder('🌿 Select phenomenon type...')
    .addOptions(
      { label: 'Shaking Grass', description: 'Rustling grass patches', value: 'grass', emoji: '🌿' },
      { label: 'Rippling Water', description: 'Bubbling water spots', value: 'water', emoji: '💧' },
      { label: 'Dust Cloud', description: 'Swirling dust in caves', value: 'dust', emoji: '💨' },
      { label: 'Bridge Shadow', description: 'Shadows under bridges', value: 'bridge', emoji: '🌉' }
    );

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('pheno_cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary).setEmoji('❌')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

// ========== MODAL DISPLAYS ==========

async function showSwarmModal(interaction: any) {
  const modal = new ModalBuilder()
    .setCustomId('swarm_modal')
    .setTitle('🌊 Report a Swarm');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('pokemon').setLabel('Pokemon Name').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Pikachu').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('region').setLabel('Region').setStyle(TextInputStyle.Short).setPlaceholder('Kanto, Johto, Hoenn, Sinnoh, Unova').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('location').setLabel('Location').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Route 1, Viridian Forest').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('hms').setLabel('HM(s) Required (Optional)').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Surf, Rock Smash').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('dangers').setLabel('Dangers (Optional)').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Explosion, Self-Destruct').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('additional').setLabel('Additional Notes (Optional)').setStyle(TextInputStyle.Paragraph).setPlaceholder('Any additional information').setRequired(false)
    )
  );

  await interaction.showModal(modal);
}

async function showAlphaModal(interaction: any) {
  const modal = new ModalBuilder()
    .setCustomId('alpha_modal')
    .setTitle('⭐ Report an Alpha');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('pokemon').setLabel('Pokemon Name').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Gyarados').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('region').setLabel('Region').setStyle(TextInputStyle.Short).setPlaceholder('Kanto, Johto, Hoenn, Sinnoh, Unova').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('location').setLabel('Location').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Route 20, Cerulean Cave').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('stats').setLabel('Gender, Egg Group, Ability').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Male, Dragon, Intimidate').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('moves').setLabel('Moveset').setStyle(TextInputStyle.Paragraph).setPlaceholder('e.g., Hydro Pump, Dragon Dance').setRequired(false)
    )
  );

  await interaction.showModal(modal);
}

async function showPhenoModal(interaction: any) {
  // Show phenomenon type selector first
  const embed = new EmbedBuilder()
    .setColor(0xA55EEA)
    .setAuthor({ name: 'PHENOMENON REPORT', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
    .setTitle('✨ What type of phenomenon?')
    .setDescription('Select the type of phenomenon you found:')
    .setThumbnail('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/531.gif')
    .setFooter({ text: 'Step 1 of 2' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('pheno_type_select')
    .setPlaceholder('🌿 Select phenomenon type...')
    .addOptions(
      { label: 'Shaking Grass', description: 'Rustling grass patches', value: 'grass', emoji: '🌿' },
      { label: 'Rippling Water', description: 'Bubbling water spots', value: 'water', emoji: '💧' },
      { label: 'Dust Cloud', description: 'Swirling dust in caves', value: 'dust', emoji: '💨' },
      { label: 'Bridge Shadow', description: 'Shadows under bridges', value: 'bridge', emoji: '🌉' }
    );

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('pheno_cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary).setEmoji('❌')
  );

  await interaction.reply({ embeds: [embed], components: [row1, row2], ephemeral: true });
}

async function showPhenoLocationSelect(interaction: any, phenoType: string) {
  const phenoData = PHENOMENON_DATA[phenoType];
  if (!phenoData) {
    await interaction.reply({ content: '❌ Invalid phenomenon type.', ephemeral: true });
    return;
  }

  const typeEmojis: Record<string, string> = { grass: '🌿', water: '💧', dust: '💨', bridge: '🌉' };

  const embed = new EmbedBuilder()
    .setColor(0xA55EEA)
    .setAuthor({ name: 'PHENOMENON REPORT', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
    .setTitle(`${typeEmojis[phenoType]} ${phenoData.type}`)
    .setDescription('Select the location where you found it:')
    .setFooter({ text: 'Step 2 of 2 • Available Pokemon will be auto-filled' });

  // Build location options (max 25)
  const options = phenoData.locations.slice(0, 25).map(loc => ({
    label: loc.name,
    description: `Available: ${loc.pokemon.slice(0, 3).join(', ')}${loc.pokemon.length > 3 ? '...' : ''}`,
    value: `${phenoType}_${loc.name}`,
    emoji: typeEmojis[phenoType]
  }));

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(`pheno_location_${phenoType}`)
    .setPlaceholder('📍 Select location...')
    .addOptions(options);

  const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('pheno_back').setLabel('Back').setStyle(ButtonStyle.Secondary).setEmoji('⬅️'),
    new ButtonBuilder().setCustomId('pheno_cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary).setEmoji('❌')
  );

  await interaction.update({ embeds: [embed], components: [row1, row2] });
}

async function handlePhenoLocationSelect(interaction: any) {
  const selected = interaction.values[0];
  const [phenoType, ...locationParts] = selected.split('_');
  const locationName = locationParts.join('_');

  const phenoData = PHENOMENON_DATA[phenoType];
  if (!phenoData) {
    await interaction.reply({ content: '❌ Error processing selection.', ephemeral: true });
    return;
  }

  const location = phenoData.locations.find(l => l.name === locationName);
  if (!location) {
    await interaction.reply({ content: '❌ Location not found.', ephemeral: true });
    return;
  }

  const availablePokemon = location.pokemon.join(', ');

  // Create the callout
  const callout = await storage.createCallout({
    type: 'pheno',
    pokemonName: null,
    region: 'Unova',
    location: `${phenoData.type} - ${locationName}`,
    availablePokemon: availablePokemon,
    reporterId: interaction.user.id,
    reporterName: interaction.user.username,
    status: 'pending'
  });

  await sendDiscordCallout(callout);

  const typeEmojis: Record<string, string> = { grass: '🌿', water: '💧', dust: '💨', bridge: '🌉' };

  await interaction.update({ 
    embeds: [
      new EmbedBuilder()
        .setColor(0x2ECC71)
        .setTitle('✅ Phenomenon Reported!')
        .setDescription(
          `**Type:** ${typeEmojis[phenoType]} ${phenoData.type}\n` +
          `**Location:** ${locationName}\n` +
          `**Available:** ${availablePokemon}\n\n` +
          '> Your report is pending moderator approval.'
        )
        .setFooter({ text: `Callout ID: ${callout.id}` })
    ],
    components: [] 
  });
}

async function showBoxesModal(interaction: any) {
  const modal = new ModalBuilder()
    .setCustomId('boxes_modal')
    .setTitle('📦 Sell Pokemon Boxes');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('pokemon').setLabel('Pokemon Name').setStyle(TextInputStyle.Short).setPlaceholder('e.g., Ditto, Magikarp, Eevee').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('amount').setLabel('Number of Boxes').setStyle(TextInputStyle.Short).setPlaceholder('e.g., 5').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('price').setLabel('Price per Box').setStyle(TextInputStyle.Short).setPlaceholder('e.g., 20000').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('ign').setLabel('Your In-Game Name').setStyle(TextInputStyle.Short).setPlaceholder('Your PokeMMO username').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('notes').setLabel('Additional Notes (Optional)').setStyle(TextInputStyle.Paragraph).setPlaceholder('e.g., Contact via DM, bulk discounts, etc.').setRequired(false)
    )
  );

  await interaction.showModal(modal);
}

async function showBoxGenderSelect(interaction: any) {
  const pokemonName = interaction.fields.getTextInputValue('pokemon');
  const amount = interaction.fields.getTextInputValue('amount');
  const price = interaction.fields.getTextInputValue('price');
  const ign = interaction.fields.getTextInputValue('ign');
  const notes = interaction.fields.getTextInputValue('notes') || '';

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle('📦 Select Gender')
    .setDescription(`**Pokemon:** ${capitalize(pokemonName)}\n**Boxes:** ${amount}\n**Price:** ${parseInt(price).toLocaleString()}/box\n\nSelect the gender of the Pokemon in your boxes:`);

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(`box_gender_${pokemonName}_${amount}_${price}_${ign}_${encodeURIComponent(notes)}`)
    .setPlaceholder('Select gender...')
    .addOptions(
      { label: 'Male', description: 'All male Pokemon', value: 'male', emoji: { name: '🔵' } },
      { label: 'Female', description: 'All female Pokemon', value: 'female', emoji: { name: '🔴' } },
      { label: 'Mixed', description: 'Both male and female', value: 'mixed', emoji: { name: '🟣' } },
      { label: 'Genderless', description: 'No gender (e.g., Ditto)', value: 'genderless', emoji: { name: '⚪' } }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function showTimerModal(interaction: any) {
  const calloutId = interaction.customId.replace('set_timer_', '');
  
  const modal = new ModalBuilder()
    .setCustomId(`timer_modal_${calloutId}`)
    .setTitle('⏱️ Set Callout Timer');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId('minutes')
        .setLabel('Timer Duration (minutes)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., 30, 60, 90')
        .setRequired(true)
    )
  );

  await interaction.showModal(modal);
}

async function showEditModal(interaction: any) {
  const calloutId = interaction.customId.replace('edit_callout_', '');
  const callout = await storage.getCallout(parseInt(calloutId));
  
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  const modal = new ModalBuilder()
    .setCustomId(`edit_modal_${calloutId}`)
    .setTitle('✏️ Edit Callout');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('pokemon').setLabel('Pokemon Name').setStyle(TextInputStyle.Short).setValue(callout.pokemonName || '').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('region').setLabel('Region').setStyle(TextInputStyle.Short).setValue(callout.region || '').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('location').setLabel('Location').setStyle(TextInputStyle.Short).setValue(callout.location || '').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('notes').setLabel('Notes').setStyle(TextInputStyle.Paragraph).setValue(callout.notes || '').setRequired(false)
    )
  );

  await interaction.showModal(modal);
}

async function showFlagMenu(interaction: any) {
  const calloutId = interaction.customId.replace('flag_callout_', '');
  
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(`flag_select_${calloutId}`)
    .setPlaceholder('🚩 Select flag reason...')
    .addOptions(
      { label: 'Report as Fake', description: 'This callout appears to be fake', value: 'fake', emoji: '🚫' },
      { label: 'Ended Early', description: 'The callout ended before timer', value: 'ended_early', emoji: '⏰' },
      { label: 'Add Information', description: 'Add more info to this callout', value: 'add_info', emoji: '📝' }
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

  await interaction.reply({ content: '**Select a flag option:**', components: [row], ephemeral: true });
}

// ========== SUBMISSION HANDLERS ==========

async function handleSwarmSubmission(interaction: any) {
  const pokemon = interaction.fields.getTextInputValue('pokemon');
  const region = interaction.fields.getTextInputValue('region');
  const location = interaction.fields.getTextInputValue('location');
  const hms = interaction.fields.getTextInputValue('hms') || null;
  const dangers = interaction.fields.getTextInputValue('dangers') || null;
  const additional = interaction.fields.getTextInputValue('additional') || null;

  const callout = await storage.createCallout({
    type: 'swarm',
    pokemonName: pokemon,
    region,
    location,
    hmsRequired: hms,
    dangerMoves: dangers,
    notes: additional,
    status: 'pending',
    reporterId: interaction.user.id,
    reporterName: interaction.user.username
  });

  await sendToModerationChannel(callout, interaction.guild);
  
  await interaction.reply({ 
    content: `✅ **Swarm Submitted!**\n\n🌊 **${pokemon}** at **${location}, ${region}**\n\n> Awaiting moderator review...`, 
    ephemeral: true 
  });
}

async function handleAlphaSubmission(interaction: any) {
  const pokemon = interaction.fields.getTextInputValue('pokemon');
  const region = interaction.fields.getTextInputValue('region');
  const location = interaction.fields.getTextInputValue('location');
  const stats = interaction.fields.getTextInputValue('stats') || '';
  const moves = interaction.fields.getTextInputValue('moves') || '';

  let gender, eggGroup, ability;
  if (stats) {
    const parts = stats.split(',').map((s: string) => s.trim());
    gender = parts[0];
    eggGroup = parts[1];
    ability = parts[2];
  }

  const callout = await storage.createCallout({
    type: 'alpha',
    pokemonName: pokemon,
    region,
    location,
    gender,
    eggGroup,
    ability,
    moveset: moves,
    status: 'pending',
    reporterId: interaction.user.id,
    reporterName: interaction.user.username
  });

  await sendToModerationChannel(callout, interaction.guild);
  
  await interaction.reply({ 
    content: `✅ **Alpha Submitted!**\n\n⭐ **${pokemon}** at **${location}, ${region}**\n\n> Awaiting moderator review...`, 
    ephemeral: true 
  });
}

async function handlePhenoSubmission(interaction: any) {
  const location = interaction.fields.getTextInputValue('location');
  const availablePokemon = interaction.fields.getTextInputValue('available_pokemon');
  const imageUrl = interaction.fields.getTextInputValue('image_url') || undefined;

  const callout = await storage.createCallout({
    type: 'pheno',
    location,
    availablePokemon,
    imageUrl,
    status: 'pending',
    reporterId: interaction.user.id,
    reporterName: interaction.user.username
  });

  await sendToModerationChannel(callout, interaction.guild);
  
  await interaction.reply({ 
    content: `✅ **Phenomenon Submitted!**\n\n✨ At **${location}**\n\n> Awaiting moderator review...`, 
    ephemeral: true 
  });
}

async function handleBoxesSubmission(interaction: any) {
  const pokemonName = interaction.fields.getTextInputValue('pokemon');
  const amount = interaction.fields.getTextInputValue('amount');
  const price = interaction.fields.getTextInputValue('price');
  const ign = interaction.fields.getTextInputValue('ign');
  const notes = interaction.fields.getTextInputValue('notes') || '';

  const normalizedName = pokemonName.toLowerCase().trim();
  
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${normalizedName}`);
    
    if (!response.ok) {
      await interaction.reply({ 
        content: `❌ **"${pokemonName}" is not a valid Pokemon name.**\n\n> Please check the spelling and try again.`, 
        ephemeral: true 
      });
      return;
    }
    
    const species = await response.json();
    const genderRate = species.gender_rate;
    
    if (genderRate === -1) {
      const displayName = capitalize(pokemonName);
      
      const existingListing = await storage.getBoxListingBySeller(interaction.user.id, normalizedName);
      if (existingListing) {
        await interaction.reply({ 
          content: `❌ You already have an active listing for **${displayName}** boxes. Remove it first before creating a new one.`, 
          ephemeral: true 
        });
        return;
      }

      const listing = await storage.createBoxListing({
        sellerId: interaction.user.id,
        sellerIgn: ign,
        pokemonName: normalizedName,
        displayName,
        gender: 'genderless',
        boxesTotal: parseInt(amount),
        boxesAvailable: parseInt(amount),
        pricePerBox: parseInt(price),
        notes: notes || null,
        status: 'available'
      });

      await sendBoxListingToChannel(listing, interaction.guild);
      
      await interaction.reply({ 
        content: `✅ **Listed Successfully!**\n\n📦 **${amount}x ${displayName}** boxes\n💰 **${parseInt(price).toLocaleString()}**/box\n\n> Your listing is now live in the marketplace!`,
        ephemeral: true
      });
      return;
    }
    
    await showBoxGenderSelect(interaction);
  } catch (err) {
    console.error('PokeAPI validation error:', err);
    await interaction.reply({ 
      content: `❌ **Could not validate Pokemon name.**\n\n> Please try again later.`, 
      ephemeral: true 
    });
  }
}

async function handleBoxGenderSelect(interaction: any) {
  const customId = interaction.customId;
  const parts = customId.replace('box_gender_', '').split('_');
  const pokemonName = parts[0];
  const amount = parseInt(parts[1]);
  const pricePerBox = parseInt(parts[2]);
  const sellerIgn = parts[3];
  const notes = decodeURIComponent(parts[4] || '');
  const gender = interaction.values[0];

  if (isNaN(amount) || isNaN(pricePerBox)) {
    await interaction.reply({ content: '❌ Invalid numbers.', ephemeral: true });
    return;
  }

  const displayName = capitalize(pokemonName);
  const normalizedName = pokemonName.toLowerCase().trim();

  const existingListing = await storage.getBoxListingBySeller(interaction.user.id, normalizedName);
  if (existingListing) {
    await interaction.update({ 
      content: `❌ You already have an active listing for **${displayName}** boxes. Remove it first before creating a new one.`, 
      embeds: [],
      components: [] 
    });
    return;
  }

  const listing = await storage.createBoxListing({
    sellerId: interaction.user.id,
    sellerIgn,
    pokemonName: normalizedName,
    displayName,
    gender,
    boxesTotal: amount,
    boxesAvailable: amount,
    pricePerBox,
    notes: notes || null,
    status: 'available'
  });

  await sendBoxListingToChannel(listing, interaction.guild);
  
  const genderEmoji = { male: '♂️', female: '♀️', mixed: '⚥', genderless: '⚪' }[gender] || '';

  await interaction.update({ 
    content: `✅ **Listed Successfully!**\n\n📦 **${amount}x ${displayName}** ${genderEmoji} boxes\n💰 **${pricePerBox.toLocaleString()}**/box\n\n> Your listing is now live in the marketplace!`,
    embeds: [],
    components: []
  });
}

async function handlePokeballSelect(interaction: any) {
  const customId = interaction.customId;
  const pokemonName = customId.replace('pokeball_select_', '');
  const ballType = interaction.values[0];
  
  await showPokemonCatchRatesWithBall(interaction, pokemonName, ballType);
}

async function handleRemoveListing(interaction: any) {
  const listingId = parseInt(interaction.customId.replace('remove_listing_', ''));
  const listing = await storage.getBoxListing(listingId);

  if (!listing) {
    await interaction.reply({ content: '❌ Listing not found.', ephemeral: true });
    return;
  }

  if (listing.sellerId !== interaction.user.id) {
    await interaction.reply({ content: '❌ You can only remove your own listings.', ephemeral: true });
    return;
  }

  if (listing.status !== 'available') {
    await interaction.reply({ content: '❌ Cannot remove listing while trade is in progress.', ephemeral: true });
    return;
  }

  await storage.deleteBoxListing(listingId);

  try {
    await interaction.message.delete();
  } catch (err) {
    console.error('Failed to delete listing message:', err);
  }

  await interaction.reply({ 
    content: `✅ Your **${listing.displayName}** boxes listing has been removed.`, 
    ephemeral: true 
  });
}

async function handleRequestPurchase(interaction: any) {
  const listingId = parseInt(interaction.customId.replace('request_purchase_', ''));
  const listing = await storage.getBoxListing(listingId);

  if (!listing) {
    await interaction.reply({ content: '❌ Listing not found.', ephemeral: true });
    return;
  }

  if (listing.sellerId === interaction.user.id) {
    await interaction.reply({ content: '❌ You cannot purchase your own listing.', ephemeral: true });
    return;
  }

  if (listing.status !== 'available') {
    await interaction.reply({ content: '❌ This listing is not available for purchase.', ephemeral: true });
    return;
  }

  const modal = new ModalBuilder()
    .setCustomId(`purchase_modal_${listingId}`)
    .setTitle(`Purchase ${listing.displayName} Boxes`);

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId('quantity')
        .setLabel(`How many boxes? (Max: ${listing.boxesAvailable})`)
        .setStyle(TextInputStyle.Short)
        .setPlaceholder(`1-${listing.boxesAvailable}`)
        .setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId('buyer_ign')
        .setLabel('Your In-Game Name')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Your PokeMMO username')
        .setRequired(true)
    )
  );

  await interaction.showModal(modal);
}

async function handlePurchaseModalSubmit(interaction: any) {
  const listingId = parseInt(interaction.customId.replace('purchase_modal_', ''));
  const quantity = parseInt(interaction.fields.getTextInputValue('quantity'));
  const buyerIgn = interaction.fields.getTextInputValue('buyer_ign');

  const listing = await storage.getBoxListing(listingId);
  if (!listing) {
    await interaction.reply({ content: '❌ Listing no longer exists.', ephemeral: true });
    return;
  }

  if (isNaN(quantity) || quantity < 1 || quantity > listing.boxesAvailable) {
    await interaction.reply({ 
      content: `❌ Invalid quantity. Please enter 1-${listing.boxesAvailable}.`, 
      ephemeral: true 
    });
    return;
  }

  const trade = await storage.createBoxTrade({
    listingId: listing.id,
    sellerId: listing.sellerId,
    sellerIgn: listing.sellerIgn,
    buyerId: interaction.user.id,
    buyerIgn,
    pokemonName: listing.pokemonName,
    displayName: listing.displayName,
    requestedBoxes: quantity,
    pricePerBox: listing.pricePerBox,
    status: 'pending'
  });

  await storage.updateBoxListing(listing.id, { status: 'ongoing' });

  await createTradeChannel(trade, listing, interaction.guild);

  await interaction.reply({ 
    content: `✅ **Purchase Request Sent!**\n\n📦 **${quantity}x ${listing.displayName}** boxes\n💰 **${(quantity * listing.pricePerBox).toLocaleString()}** total\n\n> A private trade channel has been created. Check the channel list!`,
    ephemeral: true 
  });

  await updateBoxListingMessage(listing.id, interaction.guild);
}

async function createTradeChannel(trade: any, listing: any, guild: any) {
  try {
    const channelName = `${listing.displayName.toLowerCase()}-box-${trade.id}`;
    
    const channels = await guild.channels.fetch();
    const activeServicesCategory = channels.find((c: any) => 
      c?.name === 'Active Services' && c?.type === ChannelType.GuildCategory
    );

    const roles = await guild.roles.fetch();
    const helperRole = roles.find((r: any) => r.name === 'Service Helper');
    const masterRole = roles.find((r: any) => r.name === 'Service Master');
    const modRole = roles.find((r: any) => r.name === 'Moderator');

    const permissionOverwrites: any[] = [
      { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: trade.sellerId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
      { id: trade.buyerId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
    ];

    if (helperRole) permissionOverwrites.push({ id: helperRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
    if (masterRole) permissionOverwrites.push({ id: masterRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
    if (modRole) permissionOverwrites.push({ id: modRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });

    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: activeServicesCategory?.id || null,
      permissionOverwrites
    });

    const sprite = await getPokemonSprite(listing.pokemonName);
    const genderEmoji: Record<string, string> = { male: '♂️', female: '♀️', mixed: '⚥' };
    const genderDisplay = listing.gender !== 'genderless' ? ` ${genderEmoji[listing.gender] || ''}` : '';

    const embed = new EmbedBuilder()
      .setColor(0x3498DB)
      .setTitle(`📦 ${listing.displayName} Box Trade #${trade.id}`)
      .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Seller:** <@${trade.sellerId}> (${trade.sellerIgn})\n` +
        `**Buyer:** <@${trade.buyerId}> (${trade.buyerIgn})\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Pokemon:** ${listing.displayName}${genderDisplay}\n` +
        `**Quantity:** ${trade.requestedBoxes} boxes\n` +
        `**Price:** ${trade.pricePerBox.toLocaleString()}/box\n` +
        `**Total:** ${(trade.requestedBoxes * trade.pricePerBox).toLocaleString()}\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Seller Confirmed:** ${trade.sellerConfirmed ? '✅' : '❌'}\n` +
        `**Buyer Confirmed:** ${trade.buyerConfirmed ? '✅' : '❌'}\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .setFooter({ text: `Trade ID: ${trade.id} • PókeStop#2899` })
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`trade_complete_${trade.id}`).setLabel('Complete Trade').setStyle(ButtonStyle.Success).setEmoji('✅'),
      new ButtonBuilder().setCustomId(`trade_cancel_${trade.id}`).setLabel('Cancel Trade').setStyle(ButtonStyle.Danger).setEmoji('❌'),
      new ButtonBuilder().setCustomId(`trade_report_${trade.id}`).setLabel('Report Trade').setStyle(ButtonStyle.Secondary).setEmoji('🚩')
    );

    const message = await channel.send({ 
      content: `<@${trade.sellerId}> <@${trade.buyerId}> Trade channel created!`,
      embeds: [embed], 
      components: [row] 
    });

    await storage.updateBoxTrade(trade.id, {
      tradeChannelId: channel.id,
      tradeMessageId: message.id,
      status: 'ongoing'
    });

    console.log(`Trade channel ${channelName} created for trade #${trade.id}`);
  } catch (err) {
    console.error('Failed to create trade channel:', err);
  }
}

async function updateBoxListingMessage(listingId: number, guild: any) {
  try {
    const listing = await storage.getBoxListing(listingId);
    if (!listing || !listing.messageId || !listing.channelId) return;

    const channel = await guild.channels.fetch(listing.channelId);
    if (!channel || !('messages' in channel)) return;

    const message = await (channel as TextChannel).messages.fetch(listing.messageId);
    if (!message) return;

    const sprite = await getPokemonSprite(listing.pokemonName);

    const genderEmoji: Record<string, string> = { male: '♂️', female: '♀️', mixed: '⚥', genderless: '⚪' };
    const statusEmoji: Record<string, string> = { available: '🟢', ongoing: '🟡', sold: '🔴' };
    const statusText: Record<string, string> = { available: 'Available', ongoing: 'Ongoing Trade', sold: 'Sold' };

    const genderLine = listing.gender !== 'genderless' 
      ? `**Gender:** ${genderEmoji[listing.gender] || ''} ${capitalize(listing.gender)}\n` 
      : '';

    const embed = new EmbedBuilder()
      .setColor(listing.status === 'available' ? 0x2ECC71 : listing.status === 'ongoing' ? 0xF39C12 : 0xE74C3C)
      .setTitle(`📦 ${listing.displayName} Boxes`)
      .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        genderLine +
        `**Status:** ${statusEmoji[listing.status || 'available'] || '⚪'} ${statusText[listing.status || 'available'] || listing.status}\n` +
        (listing.notes ? `**Notes:** ${listing.notes}\n` : '') +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .addFields(
        { name: '📦 Available', value: `${listing.boxesAvailable} boxes`, inline: true },
        { name: '💰 Price', value: `${listing.pricePerBox.toLocaleString()}/box`, inline: true }
      )
      .setFooter({ text: `Listing #${listing.id} • PókeStop#2899` })
      .setTimestamp();

    const buttons: ButtonBuilder[] = [];
    if (listing.status === 'available') {
      buttons.push(
        new ButtonBuilder().setCustomId(`remove_listing_${listing.id}`).setLabel('Remove Listing').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
        new ButtonBuilder().setCustomId(`request_purchase_${listing.id}`).setLabel('Request to Purchase').setStyle(ButtonStyle.Success).setEmoji('🛒')
      );
    }

    await message.edit({ 
      embeds: [embed], 
      components: buttons.length > 0 ? [new ActionRowBuilder<ButtonBuilder>().addComponents(buttons)] : [] 
    });
  } catch (err) {
    console.error('Failed to update listing message:', err);
  }
}

async function handleTradeComplete(interaction: any) {
  const tradeId = parseInt(interaction.customId.replace('trade_complete_', ''));
  const trade = await storage.getBoxTrade(tradeId);

  if (!trade) {
    await interaction.reply({ content: '❌ Trade not found.', ephemeral: true });
    return;
  }

  if (trade.status === 'awaiting_moderation') {
    await interaction.reply({ content: '❌ Trade is under moderation. Please wait for staff resolution.', ephemeral: true });
    return;
  }

  const isSeller = interaction.user.id === trade.sellerId;
  const isBuyer = interaction.user.id === trade.buyerId;

  if (!isSeller && !isBuyer) {
    await interaction.reply({ content: '❌ Only trade participants can complete the trade.', ephemeral: true });
    return;
  }

  if (isSeller && !trade.sellerConfirmed) {
    const modal = new ModalBuilder()
      .setCustomId(`seller_confirm_${tradeId}`)
      .setTitle('Confirm Trade Completion');

    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId('boxes_sold')
          .setLabel(`How many boxes did you sell? (Max: ${trade.requestedBoxes})`)
          .setStyle(TextInputStyle.Short)
          .setPlaceholder(`1-${trade.requestedBoxes}`)
          .setRequired(true)
      )
    );

    await interaction.showModal(modal);
    return;
  }

  if (isBuyer && !trade.buyerConfirmed) {
    await storage.updateBoxTrade(tradeId, { buyerConfirmed: true });
    await interaction.reply({ content: '✅ You have confirmed the trade!', ephemeral: true });
    await updateTradeEmbed(tradeId, interaction.guild);
    await checkTradeCompletion(tradeId, interaction.guild);
    return;
  }

  await interaction.reply({ content: '✅ You have already confirmed this trade.', ephemeral: true });
}

async function handleTradeCancel(interaction: any) {
  const tradeId = parseInt(interaction.customId.replace('trade_cancel_', ''));
  const trade = await storage.getBoxTrade(tradeId);

  if (!trade) {
    await interaction.reply({ content: '❌ Trade not found.', ephemeral: true });
    return;
  }

  if (trade.status === 'resumed') {
    await interaction.reply({ content: '❌ Trade cannot be cancelled after moderation resume.', ephemeral: true });
    return;
  }

  const isSeller = interaction.user.id === trade.sellerId;
  const isBuyer = interaction.user.id === trade.buyerId;

  if (!isSeller && !isBuyer) {
    await interaction.reply({ content: '❌ Only trade participants can cancel.', ephemeral: true });
    return;
  }

  await storage.updateBoxTrade(tradeId, { status: 'cancelled' });
  await storage.updateBoxListing(trade.listingId, { status: 'available' });

  try {
    const channel = await interaction.guild.channels.fetch(trade.tradeChannelId);
    if (channel) {
      await channel.delete();
    }
  } catch (err) {
    console.error('Failed to delete trade channel:', err);
  }

  await updateBoxListingMessage(trade.listingId, interaction.guild);
  await interaction.reply({ content: '❌ Trade has been cancelled.', ephemeral: true });
}

async function handleTradeReport(interaction: any) {
  const tradeId = parseInt(interaction.customId.replace('trade_report_', ''));
  const trade = await storage.getBoxTrade(tradeId);

  if (!trade) {
    await interaction.reply({ content: '❌ Trade not found.', ephemeral: true });
    return;
  }

  await storage.updateBoxTrade(tradeId, { 
    status: 'awaiting_moderation',
    reportedBy: interaction.user.id
  });

  try {
    const channels = await interaction.guild.channels.fetch();
    const flagChannel = channels.find((c: any) => c?.name === 'service-flags' && c?.type === ChannelType.GuildText);
    
    if (flagChannel) {
      const roles = await interaction.guild.roles.fetch();
      const helperRole = roles.find((r: any) => r.name === 'Service Helper');
      const masterRole = roles.find((r: any) => r.name === 'Service Master');
      
      const mentions = [helperRole, masterRole].filter(Boolean).map(r => `<@&${r!.id}>`).join(' ');

      const listing = await storage.getBoxListing(trade.listingId);
      const sprite = await getPokemonSprite(trade.pokemonName);
      
      const embed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle(`🚩 Trade Report #${tradeId}`)
        .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
        .setDescription(
          '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
          `**Pokemon:** ${trade.displayName}\n` +
          `**Quantity:** ${trade.requestedBoxes} boxes\n` +
          `**Price:** ${trade.pricePerBox.toLocaleString()}/box\n` +
          `**Total:** ${(trade.requestedBoxes * trade.pricePerBox).toLocaleString()}\n` +
          '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
          `**Seller:** <@${trade.sellerId}> (${trade.sellerIgn})\n` +
          `**Buyer:** <@${trade.buyerId}> (${trade.buyerIgn})\n` +
          `**Reported By:** <@${interaction.user.id}>\n` +
          '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
          `**Seller Confirmed:** ${trade.sellerConfirmed ? '✅' : '❌'}\n` +
          `**Buyer Confirmed:** ${trade.buyerConfirmed ? '✅' : '❌'}\n` +
          `**Trade Channel:** <#${trade.tradeChannelId}>\n` +
          '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
          `**Status:** ⚠️ AWAITING MODERATION`
        )
        .setFooter({ text: `Trade ID: ${tradeId} • Use /resumetrade to resolve` })
        .setTimestamp();

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId(`claim_trade_${tradeId}`).setLabel('Claim Ticket').setStyle(ButtonStyle.Primary).setEmoji('🎫')
      );

      const flagMessage = await (flagChannel as TextChannel).send({ 
        content: mentions || 'Service Staff Attention Required!',
        embeds: [embed], 
        components: [row] 
      });
      
      await storage.updateBoxTrade(tradeId, { flagMessageId: flagMessage.id, flagChannelId: flagChannel.id });
    }
  } catch (err) {
    console.error('Failed to send trade report:', err);
  }

  await updateTradeEmbed(tradeId, interaction.guild);
  await interaction.reply({ content: '🚩 Trade has been reported. Moderation team has been notified.', ephemeral: true });
}

async function handleClaimTrade(interaction: any) {
  const tradeId = parseInt(interaction.customId.replace('claim_trade_', ''));
  
  const member = interaction.member;
  const roles = member.roles.cache;
  const hasPermission = roles.some((r: any) => 
    ['Service Helper', 'Service Master', 'Moderator'].includes(r.name)
  );

  if (!hasPermission) {
    await interaction.reply({ 
      content: '❌ You need Service Helper, Service Master, or Moderator role to claim tickets.', 
      ephemeral: true 
    });
    return;
  }

  const trade = await storage.getBoxTrade(tradeId);
  if (!trade) {
    await interaction.reply({ content: '❌ Trade not found.', ephemeral: true });
    return;
  }

  const sprite = await getPokemonSprite(trade.pokemonName);

  const embed = new EmbedBuilder()
    .setColor(0xF39C12)
    .setTitle(`🎫 Trade Ticket #${tradeId} - CLAIMED`)
    .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
    .setDescription(
      '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
      `**Claimed By:** <@${interaction.user.id}>\n` +
      `**Pokemon:** ${trade.displayName}\n` +
      `**Seller:** <@${trade.sellerId}>\n` +
      `**Buyer:** <@${trade.buyerId}>\n` +
      `**Trade Channel:** <#${trade.tradeChannelId}>\n` +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
      '> Use `/resumetrade tradeid:' + tradeId + '` to resolve'
    )
    .setFooter({ text: `Claimed at ${new Date().toLocaleString()}` })
    .setTimestamp();

  await interaction.update({ embeds: [embed], components: [] });
}

async function updateTradeEmbed(tradeId: number, guild: any) {
  try {
    const trade = await storage.getBoxTrade(tradeId);
    if (!trade || !trade.tradeChannelId || !trade.tradeMessageId) return;

    const channel = await guild.channels.fetch(trade.tradeChannelId);
    if (!channel || !('messages' in channel)) return;

    const message = await (channel as TextChannel).messages.fetch(trade.tradeMessageId);
    if (!message) return;

    const listing = await storage.getBoxListing(trade.listingId);
    const sprite = await getPokemonSprite(trade.pokemonName);
    const genderEmoji: Record<string, string> = { male: '♂️', female: '♀️', mixed: '⚥' };
    const genderDisplay = listing && listing.gender !== 'genderless' ? ` ${genderEmoji[listing.gender] || ''}` : '';
    const statusColors: Record<string, number> = { 
      pending: 0x3498DB, ongoing: 0xF39C12, awaiting_moderation: 0xFF0000, 
      resumed: 0x9B59B6, completed: 0x2ECC71, cancelled: 0x95A5A6 
    };

    const embed = new EmbedBuilder()
      .setColor(statusColors[trade.status || 'pending'] || 0x3498DB)
      .setTitle(`📦 ${trade.displayName} Box Trade #${trade.id}`)
      .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Seller:** <@${trade.sellerId}> (${trade.sellerIgn})\n` +
        `**Buyer:** <@${trade.buyerId}> (${trade.buyerIgn})\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Pokemon:** ${trade.displayName}${genderDisplay}\n` +
        `**Quantity:** ${trade.requestedBoxes} boxes\n` +
        `**Price:** ${trade.pricePerBox.toLocaleString()}/box\n` +
        `**Total:** ${(trade.requestedBoxes * trade.pricePerBox).toLocaleString()}\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Status:** ${trade.status?.toUpperCase()}\n` +
        `**Seller Confirmed:** ${trade.sellerConfirmed ? '✅' : '❌'}\n` +
        `**Buyer Confirmed:** ${trade.buyerConfirmed ? '✅' : '❌'}\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .setFooter({ text: `Trade ID: ${trade.id} • PókeStop#2899` })
      .setTimestamp();

    const buttons: ButtonBuilder[] = [];
    const isModerated = trade.status === 'awaiting_moderation';
    const isResumed = trade.status === 'resumed';

    buttons.push(
      new ButtonBuilder().setCustomId(`trade_complete_${trade.id}`).setLabel('Complete Trade').setStyle(ButtonStyle.Success).setEmoji('✅').setDisabled(isModerated),
      new ButtonBuilder().setCustomId(`trade_cancel_${trade.id}`).setLabel('Cancel Trade').setStyle(ButtonStyle.Danger).setEmoji('❌').setDisabled(isModerated || isResumed),
      new ButtonBuilder().setCustomId(`trade_report_${trade.id}`).setLabel('Report Trade').setStyle(ButtonStyle.Secondary).setEmoji('🚩').setDisabled(isModerated)
    );

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

    await message.edit({ embeds: [embed], components: [row] });
  } catch (err) {
    console.error('Failed to update trade embed:', err);
  }
}

async function checkTradeCompletion(tradeId: number, guild: any) {
  const trade = await storage.getBoxTrade(tradeId);
  if (!trade) return;

  if (trade.sellerConfirmed && trade.buyerConfirmed) {
    const boxesSold = trade.sellerConfirmedBoxes || trade.requestedBoxes;
    const listing = await storage.getBoxListing(trade.listingId);
    
    if (listing) {
      const newAvailable = listing.boxesAvailable - boxesSold;
      
      if (newAvailable <= 0) {
        await storage.deleteBoxListing(listing.id);
        try {
          const channel = await guild.channels.fetch(listing.channelId);
          if (channel && 'messages' in channel) {
            const message = await (channel as TextChannel).messages.fetch(listing.messageId!);
            if (message) await message.delete();
          }
        } catch (err) {
          console.error('Failed to delete sold out listing:', err);
        }
      } else {
        await storage.updateBoxListing(listing.id, { 
          boxesAvailable: newAvailable,
          status: 'available'
        });
        await updateBoxListingMessage(listing.id, guild);
      }
    }

    await storage.updateBoxTrade(tradeId, { 
      status: 'completed',
      completedAt: new Date()
    });

    try {
      const channel = await guild.channels.fetch(trade.tradeChannelId);
      if (channel) {
        await (channel as TextChannel).send('✅ **Trade Completed!** This channel will be deleted in 1 minute.');
        setTimeout(async () => {
          try { await channel.delete(); } catch (e) {}
        }, 60000);
      }
    } catch (err) {
      console.error('Failed to send completion message:', err);
    }
  }
}

async function handleTimerSubmission(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('timer_modal_', ''));
  const minutes = parseInt(interaction.fields.getTextInputValue('minutes'));

  if (isNaN(minutes) || minutes < 1 || minutes > 180) {
    await interaction.reply({ content: '❌ Timer must be 1-180 minutes.', ephemeral: true });
    return;
  }

  const now = new Date();
  const endsAt = new Date(now.getTime() + minutes * 60000);

  await storage.updateCallout(calloutId, {
    timerMinutes: minutes,
    timerStartedAt: now,
    timerEndsAt: endsAt
  });

  await interaction.reply({ 
    content: `✅ Timer set for **${minutes} minutes**. You can now approve the callout.`, 
    ephemeral: true 
  });

  // Update the moderation message to show timer was set
  await updateModerationMessage(calloutId, interaction.guild);
}

async function handleEditSubmission(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('edit_modal_', ''));
  
  const pokemon = interaction.fields.getTextInputValue('pokemon');
  const region = interaction.fields.getTextInputValue('region');
  const location = interaction.fields.getTextInputValue('location');
  const notes = interaction.fields.getTextInputValue('notes');

  await storage.updateCallout(calloutId, {
    pokemonName: pokemon || undefined,
    region: region || undefined,
    location: location,
    notes: notes || undefined
  });

  await interaction.reply({ content: '✅ Callout updated!', ephemeral: true });
  await updateModerationMessage(calloutId, interaction.guild);
}

async function handleFlagSelection(interaction: any) {
  const calloutId = interaction.customId.replace('flag_select_', '');
  const flagType = interaction.values[0];

  if (flagType === 'add_info') {
    const modal = new ModalBuilder()
      .setCustomId(`flag_info_modal_${calloutId}`)
      .setTitle('📝 Add Information');

    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId('info')
          .setLabel('Additional Information')
          .setStyle(TextInputStyle.Paragraph)
          .setPlaceholder('Enter additional info for this callout')
          .setRequired(true)
      )
    );

    await interaction.showModal(modal);
  } else {
    await sendFlagToModeration(parseInt(calloutId), flagType, interaction.user, interaction.guild);
    await interaction.update({ content: '✅ Flag submitted for review.', components: [] });
  }
}

async function handleFlagInfoSubmission(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('flag_info_modal_', ''));
  const info = interaction.fields.getTextInputValue('info');

  await sendFlagToModeration(calloutId, 'add_info', interaction.user, interaction.guild, info);
  await interaction.reply({ content: '✅ Information submitted for review.', ephemeral: true });
}

// ========== MODERATION HANDLERS ==========

async function handleApproveCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('approve_callout_', ''));
  
  const member = interaction.member;
  const hasPermission = member.roles.cache.some((role: any) => 
    role.name === 'Callout Helper' || role.name === 'Callout Master'
  );

  if (!hasPermission) {
    await interaction.reply({ content: '❌ Need Callout Helper/Master role.', ephemeral: true });
    return;
  }

  const callout = await storage.getCallout(calloutId);
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  if (!callout.timerMinutes) {
    await interaction.reply({ content: '❌ Set a timer first before approving.', ephemeral: true });
    return;
  }

  if (callout.status !== 'pending') {
    await interaction.reply({ content: '❌ Already processed.', ephemeral: true });
    return;
  }

  await storage.updateCallout(calloutId, { 
    status: 'approved',
    moderatorId: interaction.user.id
  });

  const embed = EmbedBuilder.from(interaction.message.embeds[0])
    .setDescription(`**Status:** ✅ Approved by <@${interaction.user.id}>`)
    .setColor(0x2ECC71);

  await interaction.update({ embeds: [embed], components: [] });
  await sendCalloutToPublicChannel(callout, interaction.guild);

  console.log(`Callout #${calloutId} approved`);
}

async function handleDenyCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('deny_callout_', ''));
  
  const member = interaction.member;
  const hasPermission = member.roles.cache.some((role: any) => 
    role.name === 'Callout Helper' || role.name === 'Callout Master'
  );

  if (!hasPermission) {
    await interaction.reply({ content: '❌ Need Callout Helper/Master role.', ephemeral: true });
    return;
  }

  const callout = await storage.getCallout(calloutId);
  if (!callout || callout.status !== 'pending') {
    await interaction.reply({ content: '❌ Cannot deny this callout.', ephemeral: true });
    return;
  }

  await storage.updateCallout(calloutId, { 
    status: 'denied',
    moderatorId: interaction.user.id
  });

  const embed = EmbedBuilder.from(interaction.message.embeds[0])
    .setDescription(`**Status:** ❌ Denied by <@${interaction.user.id}>`)
    .setColor(0xE74C3C);

  await interaction.update({ embeds: [embed], components: [] });
  console.log(`Callout #${calloutId} denied`);
}

async function handleSeenCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('seen_callout_', ''));
  const userId = interaction.user.id;

  const callout = await storage.getCallout(calloutId);
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  let seenUsers: string[] = [];
  try {
    seenUsers = callout.seenUsers ? JSON.parse(callout.seenUsers) : [];
  } catch { seenUsers = []; }

  if (seenUsers.includes(userId)) {
    await interaction.reply({ content: '✅ You already confirmed!', ephemeral: true });
    return;
  }

  seenUsers.push(userId);
  const newCount = (callout.seenCount || 0) + 1;

  await storage.updateCallout(calloutId, {
    seenCount: newCount,
    seenUsers: JSON.stringify(seenUsers)
  });

  await interaction.reply({ content: `✅ Confirmed! (${newCount} total)`, ephemeral: true });
  await updatePublicCalloutMessage(callout, interaction.guild, newCount);
}

// ========== MESSAGE SENDERS ==========

async function sendToModerationChannel(callout: any, guild: any) {
  if (!isReady || !guild) return;

  try {
    const channels = await guild.channels.fetch();
    const channel = channels.find((c: any) => c?.name === 'callout-flags' && c?.type === ChannelType.GuildText);
    
    if (!channel) {
      console.log('#callout-flags not found');
      return;
    }

    const sprite = callout.pokemonName ? await getPokemonSprite(callout.pokemonName) : null;
    
    const colors: Record<string, number> = { swarm: 0xFFA500, alpha: 0xFF6B6B, pheno: 0x9B59B6 };
    const emojis: Record<string, string> = { swarm: '🌊', alpha: '⭐', pheno: '✨' };

    const embed = new EmbedBuilder()
      .setColor(colors[callout.type] || 0x5865F2)
      .setTitle(`〘 ${emojis[callout.type]} 〙 PENDING ${callout.type.toUpperCase()}`)
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        '**Status:** 🟡 Awaiting Review\n' +
        '**Timer:** ⏱️ Not Set\n' +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .setTimestamp();

    embed.addFields({ name: '👤 Reporter', value: `<@${callout.reporterId}>`, inline: true });

    if (callout.pokemonName) embed.addFields({ name: '🎯 Pokemon', value: callout.pokemonName, inline: true });
    if (callout.region) embed.addFields({ name: '🌍 Region', value: callout.region, inline: true });
    embed.addFields({ name: '📍 Location', value: callout.location || 'Unknown', inline: true });

    if (callout.type === 'alpha') {
      if (callout.gender) embed.addFields({ name: '⚥ Gender', value: callout.gender, inline: true });
      if (callout.eggGroup) embed.addFields({ name: '🥚 Egg Group', value: callout.eggGroup, inline: true });
      if (callout.ability) embed.addFields({ name: '✨ Ability', value: callout.ability, inline: true });
      if (callout.moveset) embed.addFields({ name: '⚔️ Moveset', value: callout.moveset });
    }

    if (callout.type === 'swarm') {
      if (callout.hmsRequired) embed.addFields({ name: '🔧 HMs', value: callout.hmsRequired, inline: true });
      if (callout.notes) embed.addFields({ name: '📝 Notes', value: callout.notes });
    }

    if (callout.type === 'pheno' && callout.availablePokemon) {
      embed.addFields({ name: '🎲 Available', value: callout.availablePokemon });
    }

    if (sprite) embed.setThumbnail(sprite);
    if (callout.type === 'pheno' && callout.imageUrl) embed.setImage(callout.imageUrl);

    embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

    const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`set_timer_${callout.id}`).setLabel('Set Timer').setStyle(ButtonStyle.Primary).setEmoji('⏱️'),
      new ButtonBuilder().setCustomId(`edit_callout_${callout.id}`).setLabel('Edit').setStyle(ButtonStyle.Secondary).setEmoji('✏️')
    );
    
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`approve_callout_${callout.id}`).setLabel('Approve').setStyle(ButtonStyle.Success).setEmoji('✅'),
      new ButtonBuilder().setCustomId(`deny_callout_${callout.id}`).setLabel('Deny').setStyle(ButtonStyle.Danger).setEmoji('❌')
    );

    const message = await (channel as TextChannel).send({ embeds: [embed], components: [row1, row2] });
    await storage.updateCallout(callout.id, { discordMessageId: message.id });

    console.log(`Callout #${callout.id} sent to moderation`);
  } catch (err) {
    console.error('Failed to send to moderation:', err);
  }
}

async function updateModerationMessage(calloutId: number, guild: any) {
  const callout = await storage.getCallout(calloutId);
  if (!callout || !callout.discordMessageId) return;

  try {
    const channels = await guild.channels.fetch();
    const channel = channels.find((c: any) => c?.name === 'callout-flags' && c?.type === ChannelType.GuildText);
    if (!channel) return;

    const message = await channel.messages.fetch(callout.discordMessageId);
    if (!message) return;

    const timerStatus = callout.timerMinutes ? `⏱️ ${callout.timerMinutes} min set` : '⏱️ Not Set';

    const embed = EmbedBuilder.from(message.embeds[0])
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        '**Status:** 🟡 Awaiting Review\n' +
        `**Timer:** ${timerStatus}\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      );

    await message.edit({ embeds: [embed] });
  } catch (err) {
    console.error('Failed to update mod message:', err);
  }
}

async function sendCalloutToPublicChannel(callout: any, guild: any) {
  if (!isReady || !guild) return;

  try {
    const channels = await guild.channels.fetch();
    const channelNames: Record<string, string> = { swarm: 'swarm-callouts', alpha: 'alpha-callouts', pheno: 'phenom-callouts' };
    const channel = channels.find((c: any) => c?.name === channelNames[callout.type] && c?.type === ChannelType.GuildText);
    
    if (!channel) return;

    // Get animated sprite
    const sprite = callout.pokemonName ? await getPokemonSprite(callout.pokemonName, true) : null;
    
    const timerDisplay = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)).replace(' remaining', '') : '⏱️ Active';
    const isEnded = callout.status === 'ended' || callout.status === 'ended_early';

    // SWARM TYPE - New 3-column design
    if (callout.type === 'swarm') {
      const statusIcon = isEnded ? '🔴' : '🟢';
      const embedColor = isEnded ? 0xE74C3C : 0x2ECC71; // Red for ended, green for active

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setAuthor({ name: '\u200b', iconURL: statusIcon === '🟢' 
          ? 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/green-orb.png'
          : 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/red-orb.png' })
        .setTitle(`**${callout.pokemonName?.toUpperCase() || 'UNKNOWN'}**`)
        .setTimestamp();

      // 3-column header row
      embed.addFields(
        { name: '[REGION]', value: callout.region || 'Unknown', inline: true },
        { name: '[LOCATION]', value: callout.location || 'Unknown', inline: true },
        { name: '[TIME]', value: timerDisplay, inline: true }
      );

      // Conditional second row - only show fields that have data
      const conditionalFields: { name: string; value: string; inline: boolean }[] = [];
      
      if (callout.hmsRequired) {
        conditionalFields.push({ name: "[HM's]", value: callout.hmsRequired, inline: true });
      }
      if (callout.dangerMoves) {
        conditionalFields.push({ name: '[DANGER]', value: callout.dangerMoves, inline: true });
      }
      if (callout.notes) {
        conditionalFields.push({ name: '[NOTES]', value: callout.notes, inline: true });
      }

      // Add conditional fields if any exist
      if (conditionalFields.length > 0) {
        embed.addFields(...conditionalFields);
      }

      if (sprite) embed.setThumbnail(sprite);
      embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

      // Only grey report button with flag emoji
      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId(`flag_callout_${callout.id}`).setStyle(ButtonStyle.Secondary).setEmoji('🚩')
      );

      // Ping format: "Pokemon name, @Swarms"
      let pingContent = '';
      const roles = await guild.roles.fetch();
      const swarmRole = roles.find((r: any) => r.name === 'Swarms');
      if (swarmRole) {
        pingContent = `${callout.pokemonName}, <@&${swarmRole.id}>`;
      }

      const message = await (channel as TextChannel).send({ content: pingContent || undefined, embeds: [embed], components: [row] });
      await storage.updateCallout(callout.id, { publicMessageId: message.id });

      console.log(`Swarm callout #${callout.id} published`);
      return;
    }

    // ALPHA & PHENO TYPES - Keep original design
    const colors: Record<string, number> = { alpha: 0xFF4757, pheno: 0xA55EEA };
    const emojis: Record<string, string> = { alpha: '⭐', pheno: '✨' };
    const typeLabels: Record<string, string> = { alpha: 'ALPHA FOUND', pheno: 'PHENOMENON' };

    // Handle phenomenon type display
    let displayTitle = callout.pokemonName?.toUpperCase() || 'UNKNOWN';
    if (callout.type === 'pheno' && callout.location) {
      const phenoTypeEmojis: Record<string, string> = { 'Shaking Grass': '🌿', 'Rippling Water': '💧', 'Dust Cloud': '💨', 'Bridge Shadow': '🌉' };
      const phenoType = callout.location.split(' - ')[0];
      const phenoEmoji = phenoTypeEmojis[phenoType] || '✨';
      displayTitle = `${phenoEmoji} ${phenoType.toUpperCase()}`;
    }

    const embed = new EmbedBuilder()
      .setColor(colors[callout.type] || 0x5865F2)
      .setAuthor({ name: typeLabels[callout.type] || 'CALLOUT', iconURL: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' })
      .setTitle(`${emojis[callout.type]} ${displayTitle}`)
      .setTimestamp();

    // Clean info box
    let infoBox = '';
    infoBox += `📍 **${callout.region || 'Unknown'}** - ${callout.location || 'Unknown'}\n`;
    infoBox += `${timerDisplay}\n`;
    infoBox += `👀 **0** trainers confirmed`;
    
    embed.setDescription(infoBox);

    // Add fields for alpha
    if (callout.type === 'alpha') {
      const alphaInfo = [];
      if (callout.gender) alphaInfo.push(`⚥ ${callout.gender}`);
      if (callout.eggGroup) alphaInfo.push(`🥚 ${callout.eggGroup}`);
      if (callout.ability) alphaInfo.push(`✨ ${callout.ability}`);
      if (alphaInfo.length > 0) {
        embed.addFields({ name: '📋 Details', value: alphaInfo.join(' • '), inline: false });
      }
      if (callout.moveset) embed.addFields({ name: '⚔️ Moveset', value: callout.moveset, inline: false });
    }

    if (callout.type === 'pheno' && callout.availablePokemon) {
      embed.addFields({ name: '🎲 Available', value: callout.availablePokemon, inline: false });
    }

    if (callout.notes) embed.addFields({ name: '📝 Notes', value: callout.notes, inline: false });

    if (sprite) embed.setThumbnail(sprite);
    if (callout.type === 'pheno' && callout.imageUrl) embed.setImage(callout.imageUrl);

    embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`seen_callout_${callout.id}`).setLabel('I See It!').setStyle(ButtonStyle.Success).setEmoji('👀'),
      new ButtonBuilder().setCustomId(`flag_callout_${callout.id}`).setLabel('Report').setStyle(ButtonStyle.Danger).setEmoji('🚩')
    );

    // Ping the role - use specific pheno type roles
    let pingRole = '';
    const roles = await guild.roles.fetch();
    
    if (callout.type === 'pheno' && callout.location) {
      // Map pheno types to specific role names
      const phenoType = callout.location.split(' - ')[0];
      const phenoRoleMap: Record<string, string> = {
        'Rippling Water': 'Water Pheno',
        'Shaking Grass': 'Grass Pheno',
        'Dust Cloud': 'Shadow Pheno',
        'Bridge Shadow': 'Shadow Pheno'
      };
      const phenoRoleName = phenoRoleMap[phenoType];
      if (phenoRoleName) {
        const phenoRole = roles.find((r: any) => r.name === phenoRoleName);
        if (phenoRole) pingRole = `<@&${phenoRole.id}> `;
      }
    } else {
      const roleNames: Record<string, string> = { alpha: 'Alphas' };
      const targetRole = roles.find((r: any) => r.name === roleNames[callout.type]);
      if (targetRole) pingRole = `<@&${targetRole.id}> `;
    }

    const message = await (channel as TextChannel).send({ content: pingRole || undefined, embeds: [embed], components: [row] });
    await storage.updateCallout(callout.id, { publicMessageId: message.id });

    console.log(`Callout #${callout.id} published`);
  } catch (err) {
    console.error('Failed to send public callout:', err);
  }
}

async function updatePublicCalloutMessage(callout: any, guild: any, seenCount: number) {
  if (!callout.publicMessageId) return;

  try {
    const channels = await guild.channels.fetch();
    const channelNames: Record<string, string> = { swarm: 'swarm-callouts', alpha: 'alpha-callouts', pheno: 'phenom-callouts' };
    const channel = channels.find((c: any) => c?.name === channelNames[callout.type] && c?.type === ChannelType.GuildText);
    if (!channel) return;

    const message = await channel.messages.fetch(callout.publicMessageId);
    if (!message) return;

    // Swarms don't have seen count updates (no "I See It!" button)
    if (callout.type === 'swarm') return;

    const timerDisplay = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)) : '⏱️ Active';

    // Clean updated description for alpha/pheno
    let infoBox = '';
    infoBox += `📍 **${callout.region || 'Unknown'}** - ${callout.location || 'Unknown'}\n`;
    infoBox += `${timerDisplay}\n`;
    infoBox += `👀 **${seenCount}** trainers confirmed`;

    const embed = EmbedBuilder.from(message.embeds[0]).setDescription(infoBox);

    await message.edit({ embeds: [embed] });
  } catch (err) {
    console.error('Failed to update public message:', err);
  }
}

async function sendFlagToModeration(calloutId: number, flagType: string, user: any, guild: any, info?: string) {
  try {
    const channels = await guild.channels.fetch();
    const channel = channels.find((c: any) => c?.name === 'callout-flags' && c?.type === ChannelType.GuildText);
    if (!channel) return;

    const callout = await storage.getCallout(calloutId);
    if (!callout) return;

    const flagLabels: Record<string, string> = {
      fake: '🚫 Reported as Fake',
      ended_early: '⏰ Marked as Ended Early',
      add_info: '📝 Additional Info'
    };

    const embed = new EmbedBuilder()
      .setColor(0xFF9800)
      .setTitle(`〘 🚩 〙 FLAG REPORT`)
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Type:** ${flagLabels[flagType]}\n` +
        `**Callout:** #${calloutId} (${callout.type})\n` +
        `**Reporter:** <@${user.id}>\n` +
        (info ? `**Info:** ${info}\n` : '') +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .setTimestamp()
      .setFooter({ text: 'PókeStop#2899 • Flag Report' });

    await (channel as TextChannel).send({ embeds: [embed] });
    console.log(`Flag report for callout #${calloutId}`);
  } catch (err) {
    console.error('Failed to send flag:', err);
  }
}

async function sendBoxListingToChannel(listing: any, guild?: any) {
  if (!isReady) return;

  try {
    const targetGuild = guild || Array.from(client.guilds.cache.values())[0];
    if (!targetGuild) return;

    const channels = await targetGuild.channels.fetch();
    const channel = channels.find((c: any) => c?.name === 'boxes-for-sale' && c?.type === ChannelType.GuildText);
    if (!channel) {
      console.log('boxes-for-sale channel not found');
      return;
    }

    const sprite = await getPokemonSprite(listing.pokemonName);

    const genderEmoji: Record<string, string> = { male: '♂️', female: '♀️', mixed: '⚥', genderless: '⚪' };
    const statusEmoji: Record<string, string> = { available: '🟢', ongoing: '🟡', sold: '🔴' };
    const statusText: Record<string, string> = { available: 'Available', ongoing: 'Ongoing Trade', sold: 'Sold' };

    const genderLine = listing.gender !== 'genderless' 
      ? `**Gender:** ${genderEmoji[listing.gender] || ''} ${capitalize(listing.gender)}\n` 
      : '';

    const embed = new EmbedBuilder()
      .setColor(listing.status === 'available' ? 0x2ECC71 : listing.status === 'ongoing' ? 0xF39C12 : 0xE74C3C)
      .setTitle(`📦 ${listing.displayName} Boxes`)
      .setThumbnail(sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png')
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        genderLine +
        `**Status:** ${statusEmoji[listing.status] || '⚪'} ${statusText[listing.status] || listing.status}\n` +
        (listing.notes ? `**Notes:** ${listing.notes}\n` : '') +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .addFields(
        { name: '📦 Available', value: `${listing.boxesAvailable} boxes`, inline: true },
        { name: '💰 Price', value: `${listing.pricePerBox.toLocaleString()}/box`, inline: true }
      )
      .setFooter({ text: `Listing #${listing.id} • PókeStop#2899` })
      .setTimestamp();

    const buttons: ButtonBuilder[] = [];

    if (listing.status === 'available') {
      buttons.push(
        new ButtonBuilder()
          .setCustomId(`remove_listing_${listing.id}`)
          .setLabel('Remove Listing')
          .setStyle(ButtonStyle.Danger)
          .setEmoji('🗑️')
      );
      buttons.push(
        new ButtonBuilder()
          .setCustomId(`request_purchase_${listing.id}`)
          .setLabel('Request to Purchase')
          .setStyle(ButtonStyle.Success)
          .setEmoji('🛒')
      );
    }

    const row = buttons.length > 0 ? new ActionRowBuilder<ButtonBuilder>().addComponents(buttons) : null;

    const roles = await targetGuild.roles.fetch();
    const boxesRole = roles.find((r: any) => r.name === 'Boxes');
    const roleMention = boxesRole ? `<@&${boxesRole.id}>` : '';

    const message = await (channel as TextChannel).send({ 
      content: roleMention ? `${roleMention} New boxes available!` : undefined,
      embeds: [embed], 
      components: row ? [row] : [] 
    });

    await storage.updateBoxListing(listing.id, { 
      messageId: message.id,
      channelId: channel.id
    });

    console.log(`Box listing #${listing.id} sent to marketplace`);
  } catch (err) {
    console.error('Failed to send box listing:', err);
  }
}

// ========== MODERATION PANEL HANDLERS ==========

async function showModeratorActions(interaction: any, calloutId: number) {
  const callout = await storage.getCallout(calloutId);
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  const sprite = callout.pokemonName ? await getPokemonSprite(callout.pokemonName) : null;
  const typeEmojis: Record<string, string> = { swarm: '🌊', alpha: '⭐', pheno: '✨' };
  const timerDisplay = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)) : '⏱️ No Timer';

  const embed = new EmbedBuilder()
    .setColor(0x3498DB)
    .setTitle(`〘 🎯 〙 MANAGE: ${callout.pokemonName || 'Unknown'} ${callout.type.toUpperCase()}`)
    .setDescription(
      '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
      `**ID:** #${callout.id}\n` +
      `**Type:** ${typeEmojis[callout.type]} ${callout.type.toUpperCase()}\n` +
      `**Region:** ${callout.region || 'N/A'}\n` +
      `**Location:** ${callout.location}\n` +
      `**Timer:** ${timerDisplay}\n` +
      `**Seen:** 👀 ${callout.seenCount || 0} players\n` +
      `**Reporter:** <@${callout.reporterId}>\n` +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━'
    )
    .setFooter({ text: 'Select an action below' })
    .setTimestamp();

  if (sprite) embed.setThumbnail(sprite);

  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`mod_end_${calloutId}`).setLabel('End Callout').setStyle(ButtonStyle.Success).setEmoji('✅'),
    new ButtonBuilder().setCustomId(`mod_end_early_${calloutId}`).setLabel('End Early').setStyle(ButtonStyle.Danger).setEmoji('⏰'),
    new ButtonBuilder().setCustomId(`mod_edit_${calloutId}`).setLabel('Edit').setStyle(ButtonStyle.Primary).setEmoji('✏️')
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`mod_timer_${calloutId}`).setLabel('Change Timer').setStyle(ButtonStyle.Secondary).setEmoji('⏱️'),
    new ButtonBuilder().setCustomId(`mod_remove_${calloutId}`).setLabel('Remove').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
    new ButtonBuilder().setCustomId(`mod_stats_${calloutId}`).setLabel('Stats').setStyle(ButtonStyle.Secondary).setEmoji('📊')
  );

  await interaction.reply({ embeds: [embed], components: [row1, row2], ephemeral: true });
}

async function handleModeratorAction(interaction: any) {
  const selected = interaction.values[0];
  await interaction.reply({ content: `Selected action: ${selected}`, ephemeral: true });
}

async function handleRefreshModPanel(interaction: any) {
  const channel = interaction.channel;
  await refreshModerationPanel(channel);
  await interaction.reply({ content: '🔄 Panel refreshed!', ephemeral: true });
}

async function handleModEndCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_end_', ''));
  const callout = await storage.getCallout(calloutId);
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  await storage.updateCallout(calloutId, { status: 'ended' });
  
  const guilds = Array.from(client.guilds.cache.values());
  for (const guild of guilds) {
    await updatePublicCalloutStatus(callout, guild, 'ended');
    const channels = await guild.channels.fetch();
    const modChannel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
    if (modChannel) await refreshModerationPanel(modChannel);
  }

  await interaction.reply({ content: `✅ Callout #${calloutId} marked as ended.`, ephemeral: true });
}

async function handleModEndEarlyCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_end_early_', ''));
  const callout = await storage.getCallout(calloutId);
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  await storage.updateCallout(calloutId, { status: 'ended_early' });
  
  const guilds = Array.from(client.guilds.cache.values());
  for (const guild of guilds) {
    await updatePublicCalloutStatus(callout, guild, 'ended_early');
    const channels = await guild.channels.fetch();
    const modChannel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
    if (modChannel) await refreshModerationPanel(modChannel);
  }

  await interaction.reply({ content: `⏰ Callout #${calloutId} marked as ended early.`, ephemeral: true });
}

async function showModEditModal(interaction: any) {
  const calloutId = interaction.customId.replace('mod_edit_', '');
  const callout = await storage.getCallout(parseInt(calloutId));
  
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  const modal = new ModalBuilder()
    .setCustomId(`mod_edit_modal_${calloutId}`)
    .setTitle('✏️ Edit Callout');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('pokemon').setLabel('Pokemon Name').setStyle(TextInputStyle.Short).setValue(callout.pokemonName || '').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('region').setLabel('Region').setStyle(TextInputStyle.Short).setValue(callout.region || '').setRequired(false)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('location').setLabel('Location').setStyle(TextInputStyle.Short).setValue(callout.location || '').setRequired(true)
    ),
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder().setCustomId('notes').setLabel('Notes').setStyle(TextInputStyle.Paragraph).setValue(callout.notes || '').setRequired(false)
    )
  );

  await interaction.showModal(modal);
}

async function showModTimerModal(interaction: any) {
  const calloutId = interaction.customId.replace('mod_timer_', '');
  
  const modal = new ModalBuilder()
    .setCustomId(`mod_timer_modal_${calloutId}`)
    .setTitle('⏱️ Change Timer');

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId('minutes')
        .setLabel('New Timer Duration (minutes)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., 30, 60, 90')
        .setRequired(true)
    )
  );

  await interaction.showModal(modal);
}

async function handleModRemoveCallout(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_remove_', ''));
  const callout = await storage.getCallout(calloutId);
  
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  // Remove from public channel
  const guilds = Array.from(client.guilds.cache.values());
  for (const guild of guilds) {
    if (callout.publicMessageId) {
      const channels = await guild.channels.fetch();
      const channelNames: Record<string, string> = { swarm: 'swarm-callouts', alpha: 'alpha-callouts', pheno: 'phenom-callouts' };
      const channel = channels.find((c: any) => c?.name === channelNames[callout.type] && c?.type === ChannelType.GuildText);
      if (channel) {
        try {
          const message = await channel.messages.fetch(callout.publicMessageId);
          if (message) await message.delete();
        } catch {}
      }
    }
    
    const modChannels = await guild.channels.fetch();
    const modChannel = modChannels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
    if (modChannel) await refreshModerationPanel(modChannel);
  }

  await storage.deleteCallout(calloutId);
  await interaction.reply({ content: `🗑️ Callout #${calloutId} removed.`, ephemeral: true });
}

async function handleModShowStats(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_stats_', ''));
  const callout = await storage.getCallout(calloutId);
  
  if (!callout) {
    await interaction.reply({ content: '❌ Callout not found.', ephemeral: true });
    return;
  }

  const timerDisplay = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)) : 'No Timer';
  const createdAt = callout.createdAt ? new Date(callout.createdAt).toLocaleString() : 'Unknown';
  
  let seenList = 'None';
  if (callout.seenUsers) {
    try {
      const users = JSON.parse(callout.seenUsers);
      seenList = users.map((id: string) => `<@${id}>`).slice(0, 10).join(', ');
      if (users.length > 10) seenList += ` +${users.length - 10} more`;
    } catch {}
  }

  const embed = new EmbedBuilder()
    .setColor(0x9B59B6)
    .setTitle(`〘 📊 〙 CALLOUT STATS: #${calloutId}`)
    .setDescription(
      '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
      `**Pokemon:** ${callout.pokemonName || 'N/A'}\n` +
      `**Type:** ${callout.type.toUpperCase()}\n` +
      `**Location:** ${callout.region} - ${callout.location}\n` +
      `**Status:** ${callout.status}\n` +
      `**Timer:** ${timerDisplay}\n` +
      `**Created:** ${createdAt}\n` +
      `**Reporter:** <@${callout.reporterId}>\n` +
      `**Moderator:** ${callout.moderatorId ? `<@${callout.moderatorId}>` : 'N/A'}\n` +
      `**Seen Count:** 👀 ${callout.seenCount || 0}\n` +
      `**Confirmed By:** ${seenList}\n` +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━'
    )
    .setFooter({ text: 'PókeStop#2899 • Callout Statistics' })
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleModTimerSubmission(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_timer_modal_', ''));
  const minutes = parseInt(interaction.fields.getTextInputValue('minutes'));

  if (isNaN(minutes) || minutes < 1 || minutes > 180) {
    await interaction.reply({ content: '❌ Timer must be 1-180 minutes.', ephemeral: true });
    return;
  }

  const now = new Date();
  const endsAt = new Date(now.getTime() + minutes * 60000);

  await storage.updateCallout(calloutId, {
    timerMinutes: minutes,
    timerStartedAt: now,
    timerEndsAt: endsAt
  });

  // Update public message
  const callout = await storage.getCallout(calloutId);
  if (callout) {
    const guilds = Array.from(client.guilds.cache.values());
    for (const guild of guilds) {
      await updatePublicCalloutMessage(callout, guild, callout.seenCount || 0);
      const channels = await guild.channels.fetch();
      const modChannel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
      if (modChannel) await refreshModerationPanel(modChannel);
    }
  }

  await interaction.reply({ content: `✅ Timer updated to ${minutes} minutes.`, ephemeral: true });
}

async function handleModEditSubmission(interaction: any) {
  const calloutId = parseInt(interaction.customId.replace('mod_edit_modal_', ''));
  
  const pokemon = interaction.fields.getTextInputValue('pokemon');
  const region = interaction.fields.getTextInputValue('region');
  const location = interaction.fields.getTextInputValue('location');
  const notes = interaction.fields.getTextInputValue('notes');

  await storage.updateCallout(calloutId, {
    pokemonName: pokemon || undefined,
    region: region || undefined,
    location: location,
    notes: notes || undefined
  });

  const callout = await storage.getCallout(calloutId);
  if (callout) {
    const guilds = Array.from(client.guilds.cache.values());
    for (const guild of guilds) {
      await updatePublicCalloutEmbed(callout, guild);
      const channels = await guild.channels.fetch();
      const modChannel = channels.find((c: any) => c?.name === 'call-outs-moderation' && c?.type === ChannelType.GuildText);
      if (modChannel) await refreshModerationPanel(modChannel);
    }
  }

  await interaction.reply({ content: '✅ Callout updated!', ephemeral: true });
}

async function updatePublicCalloutEmbed(callout: any, guild: any) {
  if (!callout.publicMessageId) return;

  try {
    const channels = await guild.channels.fetch();
    const channelNames: Record<string, string> = { swarm: 'swarm-callouts', alpha: 'alpha-callouts', pheno: 'phenom-callouts' };
    const channel = channels.find((c: any) => c?.name === channelNames[callout.type] && c?.type === ChannelType.GuildText);
    if (!channel) return;

    const message = await channel.messages.fetch(callout.publicMessageId);
    if (!message) return;

    const sprite = callout.pokemonName ? await getPokemonSprite(callout.pokemonName) : null;
    const timerDisplay = callout.timerEndsAt ? formatTimeRemaining(new Date(callout.timerEndsAt)).replace(' remaining', '') : '⏱️ Active';
    const isEnded = callout.status === 'ended' || callout.status === 'ended_early';

    // SWARM TYPE - New 3-column design
    if (callout.type === 'swarm') {
      const embedColor = isEnded ? 0xE74C3C : 0x2ECC71; // Red for ended, green for active

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setAuthor({ name: '\u200b', iconURL: isEnded 
          ? 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/red-orb.png'
          : 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/green-orb.png' })
        .setTitle(`**${callout.pokemonName?.toUpperCase() || 'UNKNOWN'}**`)
        .setTimestamp();

      // 3-column header row
      embed.addFields(
        { name: '[REGION]', value: callout.region || 'Unknown', inline: true },
        { name: '[LOCATION]', value: callout.location || 'Unknown', inline: true },
        { name: '[TIME]', value: timerDisplay, inline: true }
      );

      // Conditional second row
      const conditionalFields: { name: string; value: string; inline: boolean }[] = [];
      if (callout.hmsRequired) {
        conditionalFields.push({ name: "[HM's]", value: callout.hmsRequired, inline: true });
      }
      if (callout.dangerMoves) {
        conditionalFields.push({ name: '[DANGER]', value: callout.dangerMoves, inline: true });
      }
      if (callout.notes) {
        conditionalFields.push({ name: '[NOTES]', value: callout.notes, inline: true });
      }
      if (conditionalFields.length > 0) {
        embed.addFields(...conditionalFields);
      }

      if (sprite) embed.setThumbnail(sprite);
      embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

      await message.edit({ embeds: [embed] });
      return;
    }

    // ALPHA & PHENO - Keep original format
    const colors: Record<string, number> = { alpha: 0xE74C3C, pheno: 0x9B59B6 };
    const emojis: Record<string, string> = { alpha: '⭐', pheno: '✨' };

    const embed = new EmbedBuilder()
      .setColor(colors[callout.type] || 0x5865F2)
      .setTitle(`〘 ${emojis[callout.type]} 〙 ${callout.type.toUpperCase()} CALLOUT`)
      .setDescription(
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        `**Timer:** ${timerDisplay}\n` +
        `**Confirmed:** 👀 ${callout.seenCount || 0} players\n` +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
      )
      .setTimestamp();

    if (callout.pokemonName) embed.addFields({ name: '🎯 Pokemon', value: callout.pokemonName, inline: true });
    if (callout.region) embed.addFields({ name: '🌍 Region', value: callout.region, inline: true });
    embed.addFields({ name: '📍 Location', value: callout.location || 'Unknown', inline: true });

    if (sprite) embed.setThumbnail(sprite);
    embed.setFooter({ text: `ID: ${callout.id} • PókeStop#2899` });

    await message.edit({ embeds: [embed] });
  } catch (err) {
    console.error('Failed to update public embed:', err);
  }
}

export async function sendDiscordCallout(callout: any) {
  const guilds = Array.from(client.guilds.cache.values());
  for (const guild of guilds) {
    await sendToModerationChannel(callout, guild);
  }
}

export async function sendDiscordBoxListing(listing: any) {
  await sendBoxListingToChannel(listing);
}
