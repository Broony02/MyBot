import { useState } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useCallouts, useCreateCallout } from "@/hooks/use-callouts";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCalloutSchema, EGG_GROUPS } from "@shared/schema";
import { CalloutCard } from "@/components/callout-card";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Zap, Crown, Sparkles } from "lucide-react";
import { z } from "zod";

type FormData = z.infer<typeof insertCalloutSchema>;

export default function CalloutsPage() {
  const [activeTab, setActiveTab] = useState("swarm");
  const { data: callouts, isLoading } = useCallouts();
  const createMutation = useCreateCallout();

  const form = useForm<FormData>({
    resolver: zodResolver(insertCalloutSchema),
    defaultValues: {
      type: "swarm",
      pokemonName: "",
      region: "",
      location: "",
      // Optional defaults
      gender: "",
      eggGroup: "",
      ability: "",
      moveset: "",
      availablePokemon: "",
      imageUrl: ""
    }
  });

  const onSubmit = (data: FormData) => {
    // Explicitly set type based on active tab just in case
    createMutation.mutate({ ...data, type: activeTab }, {
      onSuccess: () => {
        form.reset({
          type: activeTab,
          pokemonName: "",
          region: "",
          location: "",
        });
      }
    });
  };

  const recentCallouts = callouts?.slice().reverse() || [];

  return (
    <LayoutShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        {/* Left Column: Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card rounded-xl p-6 border border-border shadow-lg">
            <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
              <span className="text-primary">New</span> Report
            </h2>

            <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); form.setValue('type', val); }} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50 p-1 rounded-lg">
                <TabsTrigger value="swarm" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">Swarm</TabsTrigger>
                <TabsTrigger value="alpha" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">Alpha</TabsTrigger>
                <TabsTrigger value="pheno" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Pheno</TabsTrigger>
              </TabsList>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Common Fields */}
                {(activeTab === 'swarm' || activeTab === 'alpha') && (
                  <>
                    <div className="space-y-2">
                      <Label>Pokemon Name</Label>
                      <Input {...form.register("pokemonName")} placeholder="e.g. Pikachu" className="bg-background/50 border-input" />
                    </div>
                    <div className="space-y-2">
                      <Label>Region</Label>
                      <Input {...form.register("region")} placeholder="e.g. Kanto" className="bg-background/50 border-input" />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input {...form.register("location")} placeholder="e.g. Route 1" className="bg-background/50 border-input" />
                </div>

                {/* Alpha Specifics */}
                {activeTab === 'alpha' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select onValueChange={(v) => form.setValue("gender", v)}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Unknown">Unknown</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Egg Group</Label>
                        <Select onValueChange={(v) => form.setValue("eggGroup", v)}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            {EGG_GROUPS.map(g => (
                              <SelectItem key={g} value={g}>{g}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Ability</Label>
                      <Input {...form.register("ability")} placeholder="Hidden Ability" className="bg-background/50 border-input" />
                    </div>
                    <div className="space-y-2">
                      <Label>Moveset</Label>
                      <Input {...form.register("moveset")} placeholder="Any special moves?" className="bg-background/50 border-input" />
                    </div>
                  </>
                )}

                {/* Pheno Specifics */}
                {activeTab === 'pheno' && (
                  <>
                    <div className="space-y-2">
                      <Label>Pheno Name</Label>
                      <Input {...form.register("pokemonName")} placeholder="Name of the Pheno" className="bg-background/50 border-input" />
                    </div>
                    <div className="space-y-2">
                      <Label>Available Pokemon</Label>
                      <Textarea {...form.register("availablePokemon")} placeholder="List all pokemon seen..." className="bg-background/50 border-input min-h-[100px]" />
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input {...form.register("imageUrl")} placeholder="https://..." className="bg-background/50 border-input" />
                    </div>
                  </>
                )}

                <ShinyButton 
                  type="submit" 
                  disabled={createMutation.isPending} 
                  className="w-full mt-4 h-12 text-lg uppercase tracking-widest font-bold"
                  variant={activeTab === 'swarm' ? 'success' : activeTab === 'alpha' ? 'danger' : 'primary'}
                >
                  {createMutation.isPending ? <Loader2 className="animate-spin mx-auto" /> : "Broadcast Report"}
                </ShinyButton>
              </form>
            </Tabs>
          </div>
        </div>

        {/* Right Column: Feed */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold">Recent Sightings</h2>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-xs font-bold uppercase text-amber-400 bg-amber-400/10 px-2 py-1 rounded border border-amber-400/20"><Zap size={12}/> Swarm</span>
              <span className="flex items-center gap-1 text-xs font-bold uppercase text-red-400 bg-red-400/10 px-2 py-1 rounded border border-red-400/20"><Crown size={12}/> Alpha</span>
              <span className="flex items-center gap-1 text-xs font-bold uppercase text-purple-400 bg-purple-400/10 px-2 py-1 rounded border border-purple-400/20"><Sparkles size={12}/> Pheno</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : recentCallouts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground bg-card/50 rounded-xl border border-dashed border-white/10">
              <p>No callouts reported yet. Be the first!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentCallouts.map((callout) => (
                <CalloutCard key={callout.id} callout={callout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </LayoutShell>
  );
}
