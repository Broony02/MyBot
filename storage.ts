import { db } from "./db";
import {
  callouts, boxListings, boxTrades, berryPlantings,
  type InsertCallout, type InsertBoxListing, type InsertBoxTrade, type InsertBerryPlanting,
  type Callout, type BoxListing, type BoxTrade, type BerryPlanting
} from "@shared/schema";
import { desc, eq, and, inArray, lte } from "drizzle-orm";

export interface IStorage {
  // Callouts
  getCallouts(type?: string): Promise<Callout[]>;
  getCallout(id: number): Promise<Callout | undefined>;
  getActiveCallouts(): Promise<Callout[]>;
  createCallout(callout: InsertCallout): Promise<Callout>;
  updateCallout(id: number, updates: Partial<InsertCallout>): Promise<Callout | undefined>;
  deleteCallout(id: number): Promise<void>;

  // Box Listings
  getBoxListings(): Promise<BoxListing[]>;
  getBoxListing(id: number): Promise<BoxListing | undefined>;
  getBoxListingBySeller(sellerId: string, pokemonName: string): Promise<BoxListing | undefined>;
  getActiveBoxListings(): Promise<BoxListing[]>;
  createBoxListing(listing: InsertBoxListing): Promise<BoxListing>;
  updateBoxListing(id: number, updates: Partial<InsertBoxListing>): Promise<BoxListing | undefined>;
  deleteBoxListing(id: number): Promise<void>;

  // Box Trades
  getBoxTrade(id: number): Promise<BoxTrade | undefined>;
  getTradesByListing(listingId: number): Promise<BoxTrade[]>;
  getActiveTradeByBuyer(buyerId: string, listingId: number): Promise<BoxTrade | undefined>;
  createBoxTrade(trade: InsertBoxTrade): Promise<BoxTrade>;
  updateBoxTrade(id: number, updates: Partial<InsertBoxTrade>): Promise<BoxTrade | undefined>;
  deleteBoxTrade(id: number): Promise<void>;

  // Berry Plantings
  getBerryPlantings(userId: string): Promise<BerryPlanting[]>;
  getBerryPlanting(id: number): Promise<BerryPlanting | undefined>;
  getActiveBerryPlantings(userId: string): Promise<BerryPlanting[]>;
  getReadyBerries(): Promise<BerryPlanting[]>;
  getNextAvailablePlot(userId: string): Promise<number | null>;
  createBerryPlanting(planting: InsertBerryPlanting): Promise<BerryPlanting | null>;
  updateBerryPlanting(id: number, updates: Partial<InsertBerryPlanting>): Promise<BerryPlanting | undefined>;
  deleteBerryPlanting(id: number): Promise<void>;
  deleteUserBerryPlantings(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ========== CALLOUTS ==========
  async getCallouts(type?: string): Promise<Callout[]> {
    if (type) {
      return await db.select().from(callouts).where(eq(callouts.type, type)).orderBy(desc(callouts.createdAt));
    }
    return await db.select().from(callouts).orderBy(desc(callouts.createdAt));
  }

  async getCallout(id: number): Promise<Callout | undefined> {
    const [callout] = await db.select().from(callouts).where(eq(callouts.id, id));
    return callout;
  }

  async createCallout(callout: InsertCallout): Promise<Callout> {
    const [newItem] = await db.insert(callouts).values(callout).returning();
    return newItem;
  }

  async updateCallout(id: number, updates: Partial<InsertCallout>): Promise<Callout | undefined> {
    const [updated] = await db.update(callouts).set(updates).where(eq(callouts.id, id)).returning();
    return updated;
  }

  async getActiveCallouts(): Promise<Callout[]> {
    return await db.select().from(callouts)
      .where(inArray(callouts.status, ['approved']))
      .orderBy(desc(callouts.createdAt));
  }

  async deleteCallout(id: number): Promise<void> {
    await db.delete(callouts).where(eq(callouts.id, id));
  }

  // ========== BOX LISTINGS ==========
  async getBoxListings(): Promise<BoxListing[]> {
    return await db.select().from(boxListings).orderBy(desc(boxListings.createdAt));
  }

  async getBoxListing(id: number): Promise<BoxListing | undefined> {
    const [listing] = await db.select().from(boxListings).where(eq(boxListings.id, id));
    return listing;
  }

  async getBoxListingBySeller(sellerId: string, pokemonName: string): Promise<BoxListing | undefined> {
    const [listing] = await db.select().from(boxListings)
      .where(and(
        eq(boxListings.sellerId, sellerId),
        eq(boxListings.pokemonName, pokemonName.toLowerCase())
      ));
    return listing;
  }

  async getActiveBoxListings(): Promise<BoxListing[]> {
    return await db.select().from(boxListings)
      .where(inArray(boxListings.status, ['available', 'ongoing']))
      .orderBy(desc(boxListings.createdAt));
  }

  async createBoxListing(listing: InsertBoxListing): Promise<BoxListing> {
    const [newItem] = await db.insert(boxListings).values(listing).returning();
    return newItem;
  }

  async updateBoxListing(id: number, updates: Partial<InsertBoxListing>): Promise<BoxListing | undefined> {
    const [updated] = await db.update(boxListings).set({ ...updates, updatedAt: new Date() }).where(eq(boxListings.id, id)).returning();
    return updated;
  }

  async deleteBoxListing(id: number): Promise<void> {
    await db.delete(boxListings).where(eq(boxListings.id, id));
  }

  // ========== BOX TRADES ==========
  async getBoxTrade(id: number): Promise<BoxTrade | undefined> {
    const [trade] = await db.select().from(boxTrades).where(eq(boxTrades.id, id));
    return trade;
  }

  async getTradesByListing(listingId: number): Promise<BoxTrade[]> {
    return await db.select().from(boxTrades)
      .where(eq(boxTrades.listingId, listingId))
      .orderBy(desc(boxTrades.createdAt));
  }

  async getActiveTradeByBuyer(buyerId: string, listingId: number): Promise<BoxTrade | undefined> {
    const [trade] = await db.select().from(boxTrades)
      .where(and(
        eq(boxTrades.buyerId, buyerId),
        eq(boxTrades.listingId, listingId),
        inArray(boxTrades.status, ['pending', 'ongoing', 'awaiting_moderation', 'resumed'])
      ));
    return trade;
  }

  async createBoxTrade(trade: InsertBoxTrade): Promise<BoxTrade> {
    const [newItem] = await db.insert(boxTrades).values(trade).returning();
    return newItem;
  }

  async updateBoxTrade(id: number, updates: Partial<InsertBoxTrade>): Promise<BoxTrade | undefined> {
    const [updated] = await db.update(boxTrades).set({ ...updates, updatedAt: new Date() }).where(eq(boxTrades.id, id)).returning();
    return updated;
  }

  async deleteBoxTrade(id: number): Promise<void> {
    await db.delete(boxTrades).where(eq(boxTrades.id, id));
  }

  // ========== BERRY PLANTINGS ==========
  async getBerryPlantings(userId: string): Promise<BerryPlanting[]> {
    return await db.select().from(berryPlantings)
      .where(eq(berryPlantings.userId, userId))
      .orderBy(berryPlantings.plotNumber);
  }

  async getBerryPlanting(id: number): Promise<BerryPlanting | undefined> {
    const [planting] = await db.select().from(berryPlantings).where(eq(berryPlantings.id, id));
    return planting;
  }

  async getActiveBerryPlantings(userId: string): Promise<BerryPlanting[]> {
    return await db.select().from(berryPlantings)
      .where(and(
        eq(berryPlantings.userId, userId),
        inArray(berryPlantings.status, ['growing', 'ready'])
      ))
      .orderBy(berryPlantings.plotNumber);
  }

  async getReadyBerries(): Promise<BerryPlanting[]> {
    return await db.select().from(berryPlantings)
      .where(and(
        eq(berryPlantings.status, 'growing'),
        lte(berryPlantings.harvestAt, new Date()),
        eq(berryPlantings.notified, false)
      ));
  }

  async getNextAvailablePlot(userId: string): Promise<number | null> {
    const active = await this.getActiveBerryPlantings(userId);
    if (active.length >= 6) return null;
    const usedPlots = new Set(active.map(p => p.plotNumber));
    for (let i = 1; i <= 6; i++) {
      if (!usedPlots.has(i)) return i;
    }
    return null;
  }

  async createBerryPlanting(planting: InsertBerryPlanting): Promise<BerryPlanting | null> {
    const active = await this.getActiveBerryPlantings(planting.userId);
    if (active.length >= 6) return null;
    const usedPlots = new Set(active.map(p => p.plotNumber));
    if (usedPlots.has(planting.plotNumber)) return null;
    try {
      const [newItem] = await db.insert(berryPlantings).values(planting).returning();
      return newItem;
    } catch (e: any) {
      if (e.code === '23505') return null;
      throw e;
    }
  }

  async updateBerryPlanting(id: number, updates: Partial<InsertBerryPlanting>): Promise<BerryPlanting | undefined> {
    const [updated] = await db.update(berryPlantings).set(updates).where(eq(berryPlantings.id, id)).returning();
    return updated;
  }

  async deleteBerryPlanting(id: number): Promise<void> {
    await db.delete(berryPlantings).where(eq(berryPlantings.id, id));
  }

  async deleteUserBerryPlantings(userId: string): Promise<void> {
    await db.delete(berryPlantings).where(eq(berryPlantings.userId, userId));
  }
}

export const storage = new DatabaseStorage();
