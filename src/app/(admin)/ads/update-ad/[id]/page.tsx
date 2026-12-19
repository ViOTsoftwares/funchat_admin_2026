"use client";

export const runtime = "edge";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { OneAdApi, UpdateAdApi } from "@/Api/advertisement";
import { toastMessage } from "@/lib/toast.message";
import Breadcrumbs from "@/components/Breadcrumbs";
import Spinner from "@/components/Spinner";
import AdForm, { AdFormValues } from "@/components/Ads/AdForm";

export default function UpdateAdvertisement() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialValues, setInitialValues] = useState<Partial<AdFormValues> | null>(null);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        const response: any = await OneAdApi(id);
        if (response.ok && response.data) {
          const ad = response.data;
          setInitialValues({
            _id: ad._id,
            title: ad.title || "",
            placement: ad.placement || "community_sidebar",
            adType: ad.adType || "custom_banner",
            thirdPartyNetwork: ad.thirdPartyNetwork || "Direct Advertiser",
            googleClientId: ad.googleClientId || "",
            googleSlotId: ad.googleSlotId || "",
            googleAdFormat: ad.googleAdFormat || "auto",
            iframeUrl: ad.iframeUrl || "",
            image: ad.image || "",
            targetUrl: ad.targetUrl || "",
            ctaText: ad.ctaText || "Learn More",
            badgeText: ad.badgeText || "SPONSORED",
            description: ad.description || "",
            scriptCode: ad.scriptCode || "",
            priority: ad.priority ?? 0,
            isActive: ad.isActive ?? true,
            popupEnabled: ad.popupEnabled ?? true,
            popupDelaySeconds: ad.popupDelaySeconds ?? 3,
            popupFrequency: ad.popupFrequency || "once_per_session",
            popupAutoCloseSeconds: ad.popupAutoCloseSeconds ?? 0,
          });
        } else {
          toastMessage("Advertisement not found", "error");
          router.push("/ads");
        }
      } catch {
        toastMessage("Something went wrong", "error");
      } finally {
        setFetching(false);
      }
    };
    if (id) fetchAd();
  }, [id, router]);

  const handleUpdate = async (data: FormData) => {
    setLoading(true);
    try {
      const response: any = await UpdateAdApi(data);
      if (response.ok || response.success) {
        toastMessage(response.message || "Advertisement updated successfully", "success");
        router.push("/ads");
      } else {
        toastMessage(response.message || "Failed to update advertisement", "error");
      }
    } catch {
      toastMessage("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <Breadcrumbs path="Advertisements" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Edit Advertisement</h1>
          <p className="text-sm text-slate-500 mt-1">
            Update the target page, page position, creative assets, or network settings.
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
      {initialValues && (
        <AdForm
          mode="edit"
          initialValues={initialValues}
          onSubmitForm={handleUpdate}
          loading={loading}
        />
      )}
    </div>
  );
}
