"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  CreateOperatorBatchInput,
  CropApiRecord,
  OperatorBatchRecord,
  UpdateOperatorBatchInput,
} from "@/lib/krishihaat-api";

type FormValues = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

const initialValues = (batch?: OperatorBatchRecord): FormValues => ({
  cropId: batch?.cropId ?? "",
  title: batch?.title ?? "",
  description: batch?.description ?? "",
  image: batch?.image ?? "",
  district: batch?.district ?? "",
  harvestDate: "",
  totalKg: batch ? String(batch.totalKg) : "",
  pricePerKg: batch ? String(batch.pricePerKg) : "",
  minOrderKg: batch ? String(batch.minOrderKg) : "",
  deliveryCharge: batch ? String(batch.deliveryCharge) : "",
});

const isPositiveFiniteNumber = (value: string): number | null => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const formatDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unavailable"
    : date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

const inputClass =
  "mt-2 min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#f3f0e6] px-3 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]";
const labelClass =
  "block text-xs font-semibold tracking-[0.1em] text-[#64745f] uppercase";

export function OperatorBatchForm({
  batch,
  crops,
  onCreate,
  onUpdate,
  onSaved,
  onCancel,
}: {
  batch?: OperatorBatchRecord;
  crops: CropApiRecord[];
  onCreate: (input: CreateOperatorBatchInput) => Promise<OperatorBatchRecord>;
  onUpdate: (
    id: string,
    input: UpdateOperatorBatchInput,
  ) => Promise<OperatorBatchRecord>;
  onSaved: (batch: OperatorBatchRecord) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<FormValues>(() => initialValues(batch));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(batch);

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const title = values.title.trim();
    const description = values.description.trim();
    const image = values.image.trim();
    const district = values.district.trim();
    if (!title || title.length > 150) {
      setError("Enter a title of up to 150 characters.");
      return;
    }
    if (description.length > 2000) {
      setError("Description cannot exceed 2,000 characters.");
      return;
    }
    if (image.length > 2048) {
      setError("Image URL cannot exceed 2,048 characters.");
      return;
    }
    if (!district || district.length > 120) {
      setError("Enter a district of up to 120 characters.");
      return;
    }

    const totalKg = isPositiveFiniteNumber(values.totalKg);
    const pricePerKg = isPositiveFiniteNumber(values.pricePerKg);
    const minOrderKg = isPositiveFiniteNumber(values.minOrderKg);
    const deliveryCharge = isPositiveFiniteNumber(values.deliveryCharge);
    if (totalKg === null || pricePerKg === null || minOrderKg === null || deliveryCharge === null) {
      setError("Total quantity, price, minimum order, and delivery charge must be positive numbers.");
      return;
    }
    if (minOrderKg > totalKg) {
      setError("Minimum order cannot exceed the total batch quantity.");
      return;
    }

    let harvestDate: string | undefined;
    if (values.harvestDate) {
      const parsedHarvestDate = new Date(values.harvestDate);
      if (
        Number.isNaN(parsedHarvestDate.getTime()) ||
        parsedHarvestDate.getTime() <= Date.now()
      ) {
        setError("Harvest date must be in the future.");
        return;
      }
      harvestDate = parsedHarvestDate.toISOString();
    } else if (!isEditing) {
      setError("Select a future harvest date.");
      return;
    }

    const common = {
      title,
      description,
      image,
      district,
      totalKg,
      pricePerKg,
      minOrderKg,
      deliveryCharge,
    };

    if (!batch) {
      if (!values.cropId) {
        setError("Select an active crop.");
        return;
      }
      if (!harvestDate) {
        setError("Select a future harvest date.");
        return;
      }
    }

    setIsSaving(true);
    setError(null);
    try {
      let saved: OperatorBatchRecord;
      if (!batch) {
        if (!harvestDate) {
          setError("Select a future harvest date.");
          return;
        }
        saved = await onCreate({
          ...common,
          cropId: values.cropId,
          harvestDate,
        });
      } else {
        const changes: UpdateOperatorBatchInput = {};
        if (title !== batch.title) changes.title = title;
        if (description !== (batch.description ?? "")) changes.description = description;
        if (image !== (batch.image ?? "")) changes.image = image;
        if (district !== batch.district) changes.district = district;
        if (harvestDate) changes.harvestDate = harvestDate;
        if (totalKg !== batch.totalKg) changes.totalKg = totalKg;
        if (pricePerKg !== batch.pricePerKg) changes.pricePerKg = pricePerKg;
        if (minOrderKg !== batch.minOrderKg) changes.minOrderKg = minOrderKg;
        if (deliveryCharge !== batch.deliveryCharge) changes.deliveryCharge = deliveryCharge;
        if (Object.keys(changes).length === 0) {
          setError("Change at least one field before saving.");
          return;
        }
        saved = await onUpdate(batch.id, changes);
      }
      onSaved(saved);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to save this batch. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-sm border border-[#d6c7a6]/80 bg-[#f3f0e6] p-4 sm:p-5">
      {!isEditing && (
        <label className="block">
          <span className={labelClass}>Crop</span>
          <select
            required
            value={values.cropId}
            onChange={(event) => update("cropId", event.target.value)}
            disabled={crops.length === 0 || isSaving}
            className={inputClass}
          >
            <option value="">Select an active crop</option>
            {crops.filter((crop) => crop.isActive).map((crop) => (
              <option key={crop.id} value={crop.id}>{crop.name} · {crop.category}</option>
            ))}
          </select>
          {crops.length === 0 && (
            <span className="mt-1 block text-xs text-[#8a3c2f]">
              No active crops are currently available for new batches.
            </span>
          )}
        </label>
      )}

      <label className="block">
        <span className={labelClass}>Batch title</span>
        <input
          required
          maxLength={150}
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>District</span>
          <input
            required
            maxLength={120}
            value={values.district}
            onChange={(event) => update("district", event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className={labelClass}>Harvest date and time</span>
          {batch && (
            <span className="mt-1 block text-xs normal-case tracking-normal text-[#586657]">
              Current: {formatDate(batch.harvestDate)} · leave blank to keep it
            </span>
          )}
          <input
            type="datetime-local"
            required={!batch}
            value={values.harvestDate}
            onChange={(event) => update("harvestDate", event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className={labelClass}>Total quantity (kg)</span>
          <input
            type="number"
            min="0.01"
            step="any"
            required
            value={values.totalKg}
            onChange={(event) => update("totalKg", event.target.value)}
            className={inputClass}
          />
          {batch && (
            <span className="mt-1 block text-xs text-[#586657]">
              The server adjusts available kg from this total. Sold quantity cannot be reduced.
            </span>
          )}
        </label>
        <label className="block">
          <span className={labelClass}>Price per kg (BDT)</span>
          <input
            type="number"
            min="0.01"
            step="any"
            required
            value={values.pricePerKg}
            onChange={(event) => update("pricePerKg", event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className={labelClass}>Minimum order (kg)</span>
          <input
            type="number"
            min="0.01"
            step="any"
            required
            value={values.minOrderKg}
            onChange={(event) => update("minOrderKg", event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className={labelClass}>Delivery charge (BDT)</span>
          <input
            type="number"
            min="0.01"
            step="any"
            required
            value={values.deliveryCharge}
            onChange={(event) => update("deliveryCharge", event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className={labelClass}>Image URL (optional)</span>
        <input
          type="text"
          maxLength={2048}
          value={values.image}
          onChange={(event) => update("image", event.target.value)}
          placeholder="https://..."
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className={labelClass}>Description (optional)</span>
        <textarea
          rows={3}
          maxLength={2000}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className={`${inputClass} resize-y py-2.5`}
        />
      </label>

      {error && (
        <p role="alert" className="flex items-start gap-2 text-sm leading-6 text-[#8a3c2f]">
          <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSaving || (!batch && crops.length === 0)} className="rounded-full">
          {isSaving ? "Saving batch..." : isEditing ? "Save changes" : "Create batch"}
        </Button>
        <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel} className="rounded-full">
          Cancel
        </Button>
      </div>
    </form>
  );
}
