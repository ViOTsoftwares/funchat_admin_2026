"use client";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/Spinner";
import { ENV } from "@/config";

export interface AdFormValues {
  _id?: string;
  title: string;
  placement: string;
  adType: string;
  thirdPartyNetwork: string;
  googleClientId: string;
  googleSlotId: string;
  googleAdFormat: string;
  iframeUrl: string;
  image?: string;
  targetUrl: string;
  ctaText: string;
  badgeText: string;
  description: string;
  scriptCode: string;
  priority: number;
  isActive: boolean;
  popupEnabled: boolean;
  popupDelaySeconds: number;
  popupFrequency: string;
  popupAutoCloseSeconds: number;
}

export const DEFAULT_AD_FORM: AdFormValues = {
  title: "",
  placement: "community_sidebar",
  adType: "custom_banner",
  thirdPartyNetwork: "Direct Advertiser",
  googleClientId: "ca-pub-",
  googleSlotId: "",
  googleAdFormat: "auto",
  iframeUrl: "",
  image: "",
  targetUrl: "",
  ctaText: "Learn More",
  badgeText: "SPONSORED",
  description: "",
  scriptCode: "",
  priority: 10,
  isActive: true,
  popupEnabled: true,
  popupDelaySeconds: 3,
  popupFrequency: "once_per_session",
  popupAutoCloseSeconds: 0,
};

const PAGE_PLACEMENT_OPTIONS = [
  {
    pageId: "community",
    pageLabel: "Communities (/community)",
    positions: [
      { value: "community_sidebar", label: "Left Sidebar Slot" },
    ],
  },
  {
    pageId: "random_chat",
    pageLabel: "Random Text Chat (/random-chat)",
    positions: [
      { value: "chat_top_banner", label: "Top Header Banner" },
      { value: "chat_bottom_banner", label: "Bottom Footer Banner" },
    ],
  },
  {
    pageId: "video_chat",
    pageLabel: "Random Video Chat (/random-video-chat)",
    positions: [
      { value: "video_call_banner", label: "Video Call Sponsor Banner" },
    ],
  },
  {
    pageId: "landing",
    pageLabel: "Homepage (/)",
    positions: [
      { value: "landing_featured", label: "Featured Card Section" },
    ],
  },
  {
    pageId: "global",
    pageLabel: "Global Overlay (Site-wide Popup)",
    positions: [
      { value: "popup_interstitial", label: "Popup Interstitial Modal" },
      { value: "popup_dialog", label: "Popup Dialog" },
    ],
  },
];

function resolvePageId(placement: string): string {
  const match = PAGE_PLACEMENT_OPTIONS.find((page) =>
    page.positions.some((pos) => pos.value === placement)
  );
  return match ? match.pageId : "community";
}

interface AdFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<AdFormValues>;
  onSubmitForm: (formData: FormData) => Promise<void>;
  loading: boolean;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition";

const LABEL_CLASS = "block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5";

export default function AdForm({
  mode,
  initialValues,
  onSubmitForm,
  loading,
}: AdFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<AdFormValues>({
    ...DEFAULT_AD_FORM,
    ...initialValues,
  });
  const [selectedPage, setSelectedPage] = useState<string>(() =>
    resolvePageId(initialValues?.placement || DEFAULT_AD_FORM.placement)
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(() =>
    initialValues?.image ? `${ENV.IMAGE_URL}/logos/${initialValues.image}` : null
  );

  const currentPageConfig = useMemo(
    () =>
      PAGE_PLACEMENT_OPTIONS.find((p) => p.pageId === selectedPage) ||
      PAGE_PLACEMENT_OPTIONS[0],
    [selectedPage]
  );

  const currentPositionLabel = useMemo(() => {
    const pos = currentPageConfig.positions.find(
      (p) => p.value === formData.placement
    );
    return pos?.label || formData.placement;
  }, [currentPageConfig, formData.placement]);

  const handlePageChange = (newPageId: string) => {
    setSelectedPage(newPageId);
    const pageObj = PAGE_PLACEMENT_OPTIONS.find((p) => p.pageId === newPageId);
    if (pageObj && pageObj.positions.length > 0) {
      setFormData((prev) => ({
        ...prev,
        placement: pageObj.positions[0].value,
      }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (type === "file") {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        const file = target.files[0];
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
      }
    } else {
      setFormData((prev) => {
        const updated = { ...prev, [name]: value };
        if (name === "adType") {
          if (value === "google_adsense") updated.thirdPartyNetwork = "Google AdSense";
          else if (value === "custom_script") updated.thirdPartyNetwork = "Third-Party Script";
          else if (value === "iframe_embed") updated.thirdPartyNetwork = "External Iframe";
          else updated.thirdPartyNetwork = "Direct Advertiser";
        }
        return updated;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    if (formData._id) data.append("_id", formData._id);
    data.append("title", formData.title);
    data.append("placement", formData.placement);
    data.append("adType", formData.adType);
    data.append("thirdPartyNetwork", formData.thirdPartyNetwork);
    data.append("googleClientId", formData.googleClientId);
    data.append("googleSlotId", formData.googleSlotId);
    data.append("googleAdFormat", formData.googleAdFormat);
    data.append("iframeUrl", formData.iframeUrl);
    data.append("targetUrl", formData.targetUrl);
    data.append("ctaText", formData.ctaText);
    data.append("badgeText", formData.badgeText);
    data.append("description", formData.description);
    data.append("scriptCode", formData.scriptCode);
    data.append("priority", String(formData.priority));
    data.append("isActive", String(formData.isActive));
    data.append("popupEnabled", String(formData.popupEnabled));
    data.append("popupDelaySeconds", String(formData.popupDelaySeconds));
    data.append("popupFrequency", formData.popupFrequency);
    data.append("popupAutoCloseSeconds", String(formData.popupAutoCloseSeconds));
    if (imageFile) {
      data.append("image", imageFile);
    }

    await onSubmitForm(data);
  };

  const isPopup = formData.placement.includes("popup");

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Column: Main Configuration */}
        <div className="lg:col-span-8 min-w-0 space-y-5 sm:space-y-6">
          {/* Card 1: Campaign & Page Placement */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Campaign &amp; Placement</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose the campaign title, target page, and exact page position.
              </p>
            </div>

            <div>
              <label className={LABEL_CLASS}>Campaign / Ad Title *</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Summer Partner Banner"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>Target Page *</label>
                <select
                  value={selectedPage}
                  onChange={(e) => handlePageChange(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {PAGE_PLACEMENT_OPTIONS.map((page) => (
                    <option key={page.pageId} value={page.pageId}>
                      {page.pageLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Page Position *</label>
                <select
                  name="placement"
                  value={formData.placement}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                >
                  {currentPageConfig.positions.map((pos) => (
                    <option key={pos.value} value={pos.value}>
                      {pos.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>Ad Type / Provider *</label>
                <select
                  name="adType"
                  value={formData.adType}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                >
                  <option value="custom_banner">Direct Banner / Image</option>
                  <option value="google_adsense">Google AdSense</option>
                  <option value="custom_script">Third-Party Script</option>
                  <option value="iframe_embed">Iframe Embed</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Ad Network / Sponsor Name</label>
                <input
                  type="text"
                  name="thirdPartyNetwork"
                  value={formData.thirdPartyNetwork}
                  onChange={handleChange}
                  placeholder="e.g. Google AdSense, Direct Partner"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Ad Creative / Provider Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Creative &amp; Network Setup</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure the ad creative, badge, destination link, or provider credentials.
              </p>
            </div>

            {formData.adType === "google_adsense" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-4">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                  Google AdSense Unit
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Publisher ID (data-ad-client) *</label>
                    <input
                      type="text"
                      name="googleClientId"
                      required
                      value={formData.googleClientId}
                      onChange={handleChange}
                      placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Ad Unit Slot ID (data-ad-slot) *</label>
                    <input
                      type="text"
                      name="googleSlotId"
                      required
                      value={formData.googleSlotId}
                      onChange={handleChange}
                      placeholder="1234567890"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Ad Format</label>
                  <select
                    name="googleAdFormat"
                    value={formData.googleAdFormat}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  >
                    <option value="auto">Auto Responsive</option>
                    <option value="rectangle">Rectangle</option>
                    <option value="horizontal">Horizontal Banner</option>
                    <option value="vertical">Vertical Sidebar</option>
                  </select>
                </div>
              </div>
            )}

            {formData.adType === "custom_script" && (
              <div>
                <label className={LABEL_CLASS}>Third-Party Script / HTML Code *</label>
                <textarea
                  name="scriptCode"
                  required
                  rows={5}
                  value={formData.scriptCode}
                  onChange={handleChange}
                  placeholder="<script>...</script>"
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
              </div>
            )}

            {formData.adType === "iframe_embed" && (
              <div>
                <label className={LABEL_CLASS}>Iframe Source URL *</label>
                <input
                  type="url"
                  name="iframeUrl"
                  required
                  value={formData.iframeUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/ad-frame"
                  className={INPUT_CLASS}
                />
              </div>
            )}

            {formData.adType === "custom_banner" && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLASS}>Banner Image</label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleChange}
                      className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Ad Preview"
                        className="h-16 w-28 rounded-xl border border-slate-200 object-cover shrink-0"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Ad Description</label>
                  <textarea
                    name="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Short promotional copy shown in the banner..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Destination URL</label>
                <input
                  type="url"
                  name="targetUrl"
                  value={formData.targetUrl}
                  onChange={handleChange}
                  placeholder="https://partner-site.com"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Badge Text</label>
                <input
                  type="text"
                  name="badgeText"
                  value={formData.badgeText}
                  onChange={handleChange}
                  placeholder="SPONSORED"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {formData.adType === "custom_banner" && (
              <div>
                <label className={LABEL_CLASS}>Call-To-Action Button Text</label>
                <input
                  type="text"
                  name="ctaText"
                  value={formData.ctaText}
                  onChange={handleChange}
                  placeholder="Learn More"
                  className={INPUT_CLASS}
                />
              </div>
            )}
          </div>

          {/* Card 3: Popup Options (only when Popup position selected) */}
          {isPopup && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Popup Timing &amp; Frequency</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Controls when and how often this popup modal opens.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    name="popupEnabled"
                    checked={formData.popupEnabled}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Enable Popup
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Trigger Delay (sec)</label>
                  <select
                    name="popupDelaySeconds"
                    value={formData.popupDelaySeconds}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  >
                    <option value={0}>Immediate (0s)</option>
                    <option value={3}>3 Seconds</option>
                    <option value={5}>5 Seconds</option>
                    <option value={10}>10 Seconds</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Frequency</label>
                  <select
                    name="popupFrequency"
                    value={formData.popupFrequency}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  >
                    <option value="once_per_session">Once Per Session</option>
                    <option value="once_per_day">Once Per Day</option>
                    <option value="every_page_view">Every Page View</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Auto-Close (sec)</label>
                  <select
                    name="popupAutoCloseSeconds"
                    value={formData.popupAutoCloseSeconds}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  >
                    <option value={0}>Manual Close</option>
                    <option value={5}>5 Seconds</option>
                    <option value={10}>10 Seconds</option>
                    <option value={15}>15 Seconds</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Publishing & Summary */}
        <div className="lg:col-span-4 min-w-0 space-y-5 sm:space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5 lg:sticky lg:top-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Publishing</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review placement and visibility before saving.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Page:</span>
                <span className="font-semibold text-slate-800 text-right">
                  {currentPageConfig.pageLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Position:</span>
                <span className="font-semibold text-indigo-700 text-right">
                  {currentPositionLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Slot Key:</span>
                <code className="font-mono text-[11px] text-slate-600">{formData.placement}</code>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Priority (Higher shows first)</label>
              <input
                type="number"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>

            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 transition">
              <div>
                <span className="block text-sm font-semibold text-slate-800">Active Status</span>
                <span className="block text-xs text-slate-500">Show this ad live on site</span>
              </div>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition"
              >
                {loading && <Spinner />}
                {mode === "create" ? "Create Advertisement" : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/ads")}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

