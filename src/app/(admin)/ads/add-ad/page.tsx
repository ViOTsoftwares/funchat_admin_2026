"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CreateAdApi } from "@/Api/advertisement";
import { toastMessage } from "@/lib/toast.message";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdForm from "@/components/Ads/AdForm";

export default function AddAdvertisement() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCreate = async (data: FormData) => {
    setLoading(true);
    try {
      const response: any = await CreateAdApi(data);
      if (response.ok || response.success) {
        toastMessage(response.message || "Advertisement created successfully", "success");
        router.push("/ads");
      } else {
        toastMessage(response.message || "Failed to create advertisement", "error");
      }
    } catch {
      toastMessage("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      <Breadcrumbs path="Advertisements" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Create Advertisement</h1>
          <p className="text-sm text-slate-500 mt-1">
            Select the target page, page position, and ad creative or network configuration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/ads")}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
        >
          <span aria-hidden="true">←</span>
          Back to Ads
        </button>
      </div>
      <AdForm mode="create" onSubmitForm={handleCreate} loading={loading} />
    </div>
  );
}
