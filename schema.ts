import { pgTable, text, serial, integer, timestamp, boolean, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Callouts for Swarms, Alphas, Phenoms
export const callouts = pgTable("callouts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'swarm', 'alpha', 'pheno'
  pokemonName: text("pokemon_name"),
  region: text("region"),
  location: text("location").notNull(),
  // Alpha specific
  gender: text("gender"),
  eggGroup: text("egg_group"),
  ability: text("ability"),
  moveset: text("moveset"),
  // Pheno specific
  availablePokemon: text("available_pokemon"),
  imageUrl: text("image_url"),
  // Swarm optional fields
  hmsRequired: text("hms_required"),
  dangerMoves: text("danger_moves"),
  notes: text("notes"),
  // Moderation
  status: text("status").default("pending"), // 'pending', 'approved', 'denied', 'ended', 'ended_early'
  reporterId: text("reporter_id"),
  reporterName: text("reporter_name"),
  moderatorId: text("moderator_id"),
  discordMessageId: text("discord_message_id"),
  publicMessageId: text("public_message_id"),
  // Timer and tracking
  timerMinutes: integer("timer_minutes"),
  timerStartedAt: timestamp("timer_started_at"),
  timerEndsAt: timestamp("timer_ends_at"),
  seenCount: integer("seen_count").default(0),
  seenUsers: text("seen_users"), // JSON array of user IDs
  // Flagging
  flagReports: text("flag_reports"), // JSON array of flag reports
  createdAt: timestamp("created_at").defaultNow(),
});

// Box Selling Service - Enhanced
export const boxListings = pgTable("box_listings", {
  id: serial("id").primaryKey(),
  sellerId: text("seller_id").notNull(), // Discord user ID
  sellerIgn: text("seller_ign").notNull(), // In-game name
  pokemonName: text("pokemon_name").notNull(), // Pokemon name (normalized lowercase)
  displayName: text("display_name").notNull(), // Properly capitalized display name
  gender: text("gender").notNull(), // 'male', 'female', 'mixed', 'genderless'
  boxesTotal: integer("boxes_total").notNull(), // Original amount listed
  boxesAvailable: integer("boxes_available").notNull(), // Current available boxes
  pricePerBox: integer("price_per_box").notNull(),
  notes: text("notes"), // Optional additional notes
  status: text("status").default("available"), // 'available', 'ongoing', 'sold'
  messageId: text("message_id"), // Discord message ID of the listing embed
  channelId: text("channel_id"), // Discord channel ID where listing is posted
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  uniqueSellerPokemon: unique().on(table.sellerId, table.pokemonName),
}));

// Box Trades
export const boxTrades = pgTable("box_trades", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull(), // Reference to box_listings
  sellerId: text("seller_id").notNull(), // Discord user ID
  sellerIgn: text("seller_ign").notNull(),
  buyerId: text("buyer_id").notNull(), // Discord user ID
  buyerIgn: text("buyer_ign").notNull(),
  pokemonName: text("pokemon_name").notNull(),
  displayName: text("display_name").notNull(),
  requestedBoxes: integer("requested_boxes").notNull(),
  pricePerBox: integer("price_per_box").notNull(),
  // Confirmation status
  sellerConfirmed: boolean("seller_confirmed").default(false),
  buyerConfirmed: boolean("buyer_confirmed").default(false),
  sellerConfirmedBoxes: integer("seller_confirmed_boxes"), // Actual boxes sold
  // Trade status
  status: text("status").default("pending"), // 'pending', 'ongoing', 'awaiting_moderation', 'resumed', 'completed', 'cancelled'
  // Moderation
  reportedBy: text("reported_by"), // Who reported the trade
  reportReason: text("report_reason"),
  claimedBy: text("claimed_by"), // Moderator who claimed the ticket
  moderatorId: text("moderator_id"), // Moderator who resolved the trade
  flagMessageId: text("flag_message_id"), // Message ID in service-flags channel
  flagChannelId: text("flag_channel_id"), // Channel ID of service-flags
  // Channel
  tradeChannelId: text("trade_channel_id"), // Private trade channel
  tradeMessageId: text("trade_message_id"), // Embed message in trade channel
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertCalloutSchema = createInsertSchema(callouts).omit({ 
  id: true, 
  createdAt: true 
});

export const insertBoxListingSchema = createInsertSchema(boxListings).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true
});

export const insertBoxTradeSchema = createInsertSchema(boxTrades).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  completedAt: true
});

export type Callout = typeof callouts.$inferSelect;
export type InsertCallout = z.infer<typeof insertCalloutSchema>;

export type BoxListing = typeof boxListings.$inferSelect;
export type InsertBoxListing = z.infer<typeof insertBoxListingSchema>;

export type BoxTrade = typeof boxTrades.$inferSelect;
export type InsertBoxTrade = z.infer<typeof insertBoxTradeSchema>;

// Enums/Constants for Validation
export const CALLOUT_TYPES = ['swarm', 'alpha', 'pheno'] as const;
export const BOX_GENDERS = ['male', 'female', 'mixed', 'genderless'] as const;
export const LISTING_STATUS = ['available', 'ongoing', 'sold'] as const;
export const TRADE_STATUS = ['pending', 'ongoing', 'awaiting_moderation', 'resumed', 'completed', 'cancelled'] as const;

export const EGG_GROUPS = [
  'Monster', 'Bug', 'Flying', 'Plant', 'Field', 'Fairy', 'Humanoid', 
  'Mineral', 'Chaos', 'Dragon', 'Water A', 'Water B', 'Water C', 
  'Genderless', 'Ditto', 'Cannot Breed'
] as const;

// Berry Farm Tracking
export const berryPlantings = pgTable("berry_plantings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Discord user ID
  berryType: text("berry_type").notNull(), // Berry name (e.g., 'leppaberry')
  plotNumber: integer("plot_number").notNull(), // Plot 1-6 for tracking multiple plantings
  plantedAt: timestamp("planted_at").notNull(),
  lastWateredAt: timestamp("last_watered_at"),
  waterCount: integer("water_count").default(0), // Times watered (max 4)
  harvestAt: timestamp("harvest_at").notNull(), // When berry can be harvested
  status: text("status").default("growing"), // 'growing', 'ready', 'harvested'
  notified: boolean("notified").default(false), // If user was notified of harvest
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserPlot: unique().on(table.userId, table.plotNumber),
}));

export const insertBerryPlantingSchema = createInsertSchema(berryPlantings).omit({ 
  id: true, 
  createdAt: true 
});

export type BerryPlanting = typeof berryPlantings.$inferSelect;
export type InsertBerryPlanting = z.infer<typeof insertBerryPlantingSchema>;
