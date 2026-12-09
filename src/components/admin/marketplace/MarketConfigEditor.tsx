"use client";

import React, { useState } from "react";
import { Save, Scale } from "lucide-react";
import toast from "react-hot-toast";
import { adminRequest, NumberField, Panel } from "~/components/admin/fields";
import { Button } from "~/components/ui/button";
import type { MarketConfig } from "~/server/marketplace/config";

/** Tax, listing cap and listing lifetime for the whole marketplace. */
export function MarketConfigEditor(props: { initial: MarketConfig }) {
  const [saved, setSaved] = useState(props.initial);
  const [taxPercent, setTaxPercent] = useState(props.initial.taxRate * 100);
  const [maxListings, setMaxListings] = useState(props.initial.maxListings);
  const [listingDays, setListingDays] = useState(props.initial.listingDays);
  const [saving, setSaving] = useState(false);
  const next = {
    taxRate: Math.round(taxPercent * 100) / 10_000,
    maxListings,
    listingDays,
  };
  const dirty =
    next.taxRate !== saved.taxRate ||
    next.maxListings !== saved.maxListings ||
    next.listingDays !== saved.listingDays;

  const save = async () => {
    setSaving(true);
    try {
      await adminRequest("/api/admin/marketplace/config", "PATCH", next);
      setSaved(next);
      toast.success("Marketplace rules saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title={
        <>
          <Scale className="h-4 w-4 text-amber-300" aria-hidden="true" />
          Rules
        </>
      }
      description={
        <>
          The tax is taken from the seller on every sale and leaves the game.
          Changes apply at once, also to listings already up: a shorter window
          can expire them immediately. Expired listings stay with the seller
          until withdrawn and still count toward the cap.
        </>
      }
      action={
        <Button onClick={() => void save()} disabled={saving || !dirty}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : "Save rules"}
        </Button>
      }
    >
      <div className="grid gap-5 sm:grid-cols-3">
        <NumberField
          label="Sales tax"
          hint="0 to 90."
          value={taxPercent}
          min={0}
          max={90}
          step={0.5}
          suffix="%"
          onChange={setTaxPercent}
        />
        <NumberField
          label="Listings per player"
          hint="1 to 500."
          value={maxListings}
          min={1}
          max={500}
          onChange={setMaxListings}
        />
        <NumberField
          label="Listing lifetime"
          hint="1 to 90."
          value={listingDays}
          min={1}
          max={90}
          suffix="days"
          onChange={setListingDays}
        />
      </div>
    </Panel>
  );
}
