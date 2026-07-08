import React, { useState } from "react";
import { Member } from "../types";
import {
  UserPlus,
  Check,
  Phone,
  Camera,
  Upload,
  X,
  RefreshCw,
  Plus,
  Trash2,
  Mars,
  Venus,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const formatWithCommas = (val: number | string) => {
  if (val === undefined || val === null || val === "") return "";
  const clean = String(val)
    .replace(/,/g, "")
    .replace(/[^0-9]/g, "");
  if (clean === "") return "";
  return Number(clean).toLocaleString("en-US");
};

interface AddMemberViewProps {
  onAddMember: (memberData: Omit<Member, "id" | "createdAt">) => void;
  simulatedToday: string;
  groupName?: string | null;
}

export default function AddMemberView({
  onAddMember,
  simulatedToday,
  groupName,
}: AddMemberViewProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [daysFee, setDaysFee] = useState<number | "">("");
  const [admissionFee, setAdmissionFee] = useState<number | "">("");
  const [tenure, setTenure] = useState<number | "">(30); // Default to 30 days
  const [startDate, setStartDate] = useState(simulatedToday || "");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [gender, setGender] = useState<"male" | "female" | undefined>(
    undefined,
  );
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMess, setErrorMess] = useState("");
  const [metadata, setMetadata] = useState<{ key: string; value: string }[]>(
    [],
  );

  // States to hold last added member info for nice success screen
  const [addedName, setAddedName] = useState("");
  const [addedPhone, setAddedPhone] = useState("");
  const [addedPlan, setAddedPlan] = useState("");
  const [addedPaid, setAddedPaid] = useState(0);

  // Dual plan states
  const [planType, setPlanType] = useState<"days" | "monthly">("monthly");
  const [months, setMonths] = useState<number | "">(1); // Default to 1 month
  const [monthlyFee, setMonthlyFee] = useState<number | "">("");
  const [isMonthEndToMonthEnd, setIsMonthEndToMonthEnd] = useState(false);

  // Sync state if simulatedToday changes
  React.useEffect(() => {
    if (simulatedToday) {
      setStartDate(simulatedToday);
    }
  }, [simulatedToday]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMetadata = () => {
    setMetadata([...metadata, { key: "", value: "" }]);
  };

  const handleRemoveMetadata = (index: number) => {
    setMetadata(metadata.filter((_, i) => i !== index));
  };

  const handleMetadataChange = (
    index: number,
    field: "key" | "value",
    value: string,
  ) => {
    const newMetadata = [...metadata];
    const maxLength = field === "key" ? 8 : 18;
    newMetadata[index][field] = value.slice(0, maxLength);
    setMetadata(newMetadata);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMess("");

    if (!name.trim()) {
      setErrorMess("Please provide a valid name");
      return;
    }
    if (!phone.slice(0, 15).trim() || phone.length < 8) {
      setErrorMess("Please provide a valid phone number (at least 8 digits)");
      return;
    }

    const finalMonths = planType === "monthly" ? Number(months || 1) : 1;
    const finalDaysFee =
      planType === "days"
        ? daysFee
        : monthlyFee !== ""
          ? monthlyFee * finalMonths
          : "";

    let finalTenure = 0;
    if (planType === "days") {
      finalTenure = Number(tenure);
    } else {
      const parts = startDate.split("-");
      const startObj =
        parts.length === 3
          ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
          : new Date(startDate);
      const endObj = new Date(startObj);
      if (finalMonths === 0) {
        endObj.setTime(startObj.getTime());
      } else if (isMonthEndToMonthEnd) {
        endObj.setFullYear(
          startObj.getFullYear(),
          startObj.getMonth() + finalMonths,
          0,
        );
      } else {
        endObj.setMonth(endObj.getMonth() + finalMonths);
      }
      const diffTime = endObj.getTime() - startObj.getTime();
      finalTenure = Math.round(diffTime / (1000 * 60 * 60 * 24));
    }

    if (finalDaysFee === "" || finalDaysFee < 0) {
      setErrorMess(
        planType === "days"
          ? "Please specify a valid Fee for Days"
          : "Please specify a valid Monthly Fee",
      );
      return;
    }
    if (admissionFee === "" || admissionFee < 0) {
      setErrorMess("Please specify a valid Admission Fee (use 0 if none)");
      return;
    }
    if (finalTenure <= 0) {
      setErrorMess(
        planType === "days"
          ? "Please specify a subscription tenure (at least 1 day)"
          : "Please specify a valid number of months",
      );
      return;
    }
    if (planType === "monthly" && (months === "" || months < 1)) {
      setErrorMess("Please specify a valid Months Plan (at least 1 month)");
      return;
    }
    if (!startDate) {
      setErrorMess("Please select a starting date");
      return;
    }

    // Filter out empty metadata
    const validMetadata = metadata.filter(
      (m) => m.key.trim() !== "" || m.value.trim() !== "",
    );

    setAddedName(name.trim());
    setAddedPhone(phone.trim());
    setAddedPlan(
      planType === "monthly"
        ? `${months} Month${Number(months) > 1 ? "s" : ""} Plan`
        : `${tenure} Days Plan`,
    );
    setAddedPaid(Number(finalDaysFee) + Number(admissionFee || 0));

    onAddMember({
      name: name.trim(),
      phone: phone.trim(),
      daysFee: Number(finalDaysFee),
      admissionFee: Number(admissionFee),
      tenure: Number(finalTenure),
      startDate: startDate,
      photoUrl: photoUrl || undefined,
      metadata: validMetadata.length > 0 ? validMetadata : undefined,
      gender: gender,
    });

    setIsSuccess(true);
    setName("");
    setPhone("");
    setDaysFee("");
    setMonthlyFee("");
    setAdmissionFee("");
    setTenure(30);
    setMonths(1);
    setPlanType("monthly");
    setPhotoUrl("");
    setGender(undefined);
    setIsMonthEndToMonthEnd(false);
    setMetadata([]);
  };

  const getCalculatedEndDate = () => {
    if (!startDate)
      return { startDateFormatted: "-", endDateFormatted: "-", totalDays: 0 };

    const parts = startDate.split("-");
    const startObj =
      parts.length === 3
        ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
        : new Date(startDate);

    const endObj = new Date(startObj);
    let totalDays = 0;

    if (planType === "days") {
      totalDays = Number(tenure || 0);
      endObj.setDate(endObj.getDate() + totalDays);
    } else {
      const targetMonths = Number(months || 0);
      if (targetMonths === 0) {
        endObj.setTime(startObj.getTime());
      } else if (isMonthEndToMonthEnd) {
        endObj.setFullYear(
          startObj.getFullYear(),
          startObj.getMonth() + targetMonths,
          0,
        );
      } else {
        endObj.setMonth(endObj.getMonth() + targetMonths);
      }
      const diffTime = endObj.getTime() - startObj.getTime();
      totalDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    }

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };

    return {
      startDateFormatted: formatDate(startObj),
      endDateFormatted: formatDate(endObj),
      totalDays,
    };
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="hidden md:block">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          {groupName ? `Add ${groupName} Member` : "Add Member"}
        </h1>
      </div>

      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl relative overflow-hidden"
            >
              {/* Animated checkmark ring */}
              <div className="flex justify-center">
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    delay: 0.1,
                    type: "spring",
                    stiffness: 150,
                    damping: 11,
                  }}
                  className="w-20 h-20 rounded-full bg-emerald-500/10 border-4 border-emerald-500 flex items-center justify-center text-emerald-400 relative"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.35, type: "spring" }}
                  >
                    <Check size={36} className="stroke-[3.5]" />
                  </motion.div>
                  {/* Outer rings */}
                  <div className="absolute -inset-1 border border-emerald-500/30 rounded-full animate-spin [animation-duration:8s]" />
                  <div className="absolute -inset-3 border border-emerald-500/10 rounded-full animate-spin [animation-duration:12s] reverse" />
                </motion.div>
              </div>

              <div className="space-y-2">
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-2xl font-black text-white tracking-tight"
                >
                  Welcome aboard!
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-zinc-400 text-xs leading-relaxed"
                >
                  <span className="font-extrabold text-zinc-100">
                    {addedName}
                  </span>{" "}
                  has been successfully added to your membership list.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="bg-zinc-900 border border-zinc-800/60 rounded-2xl p-4.5 text-xs space-y-2.5 text-zinc-400 text-left"
              >
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Phone Number:</span>
                  <span className="text-zinc-200 font-mono font-bold">
                    {addedPhone}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-zinc-800/40 pt-2">
                  <span className="text-zinc-500">Plan Option:</span>
                  <span className="text-indigo-400 font-extrabold">
                    {addedPlan}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-zinc-800/40 pt-2">
                  <span className="text-zinc-500">Total Collected:</span>
                  <span className="text-emerald-400 font-black text-sm">
                    ₹{addedPaid}
                  </span>
                </div>
              </motion.div>

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65 }}
                onClick={() => setIsSuccess(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-extrabold py-3 px-4 rounded-xl text-xs transition cursor-pointer shadow-lg shadow-emerald-950/50"
              >
                Awesome, Done!
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {errorMess && (
        <div className="bg-red-950/80 border border-red-800 text-red-300 rounded-2xl p-4 text-xs font-semibold">
          ⚠️ {errorMess}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo Upload & Gender Selector Section */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 pb-6">
          <div className="relative group w-24 h-24 sm:w-32 sm:h-32 shrink-0">
            <div
              className={`w-full h-full rounded-2xl ${photoUrl ? "border-2 border-transparent" : "border-2 border-dashed border-zinc-700"} bg-zinc-900/50 flex flex-col items-center justify-center text-zinc-500 overflow-hidden relative`}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <Camera size={28} className="mb-1 opacity-20" />
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-20">
                    No Photo
                  </span>
                </>
              )}
            </div>
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl("")}
                className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-lg border-2 border-zinc-950 hover:bg-red-600 transition"
                title="Remove Photo"
              >
                <X size={12} strokeWidth={3} />
              </button>
            )}
          </div>

          {/* Camera/Gallery & Gender Selector Wrapper */}
          <div className="flex flex-1 min-w-[200px] flex-row items-center justify-start gap-4 sm:gap-6">
            <div className="flex flex-col gap-2 shrink-0">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                id="camera-upload"
                onChange={handlePhotoUpload}
              />
              <label
                htmlFor="camera-upload"
                className="flex items-center justify-start gap-2.5 px-4 sm:px-5 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-blue-500/50 transition-all text-xs font-bold text-zinc-300 cursor-pointer m-0 whitespace-nowrap"
              >
                <Camera size={16} className="text-blue-400 shrink-0" />
                Camera
              </label>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="photo-upload"
                onChange={handlePhotoUpload}
              />
              <label
                htmlFor="photo-upload"
                className="flex items-center justify-start gap-2.5 px-4 sm:px-5 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-emerald-500/50 transition-all text-xs font-bold text-zinc-300 cursor-pointer m-0 whitespace-nowrap"
              >
                <Upload size={16} className="text-emerald-400 shrink-0" />
                Gallery
              </label>
            </div>

            {/* Gender Selector Block */}
            <div className="flex flex-col gap-2 shrink-0">
              <div className="flex flex-col gap-1 p-1 bg-zinc-950 border border-zinc-900 rounded-2xl relative h-24 w-12 sm:w-14">
                {/* Dynamic slider background */}
                {gender !== undefined && (
                  <motion.div
                    className={`absolute left-1 right-1 rounded-xl border transition-colors duration-350 ${
                      gender === "male"
                        ? "bg-blue-600/15 border-blue-500/35 shadow-[0_0_12px_rgba(59,130,246,0.15)]"
                        : "bg-pink-600/15 border-pink-500/35 shadow-[0_0_12px_rgba(236,72,153,0.15)]"
                    }`}
                    layoutId="activeGenderBackground"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    style={{
                      top: gender === "male" ? "4px" : "calc(50% + 2px)",
                      bottom: gender === "male" ? "calc(50% + 2px)" : "4px",
                    }}
                  />
                )}

                {/* Male Option */}
                <button
                  type="button"
                  onClick={() =>
                    setGender((prev) => (prev === "male" ? undefined : "male"))
                  }
                  className={`flex-1 flex items-center justify-center h-full relative z-10 transition-all duration-300 rounded-xl cursor-pointer ${
                    gender === "male"
                      ? "text-blue-400 bg-blue-500/5"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                  title="Male"
                >
                  <Mars
                    size={18}
                    className={
                      gender === "male"
                        ? "animate-pulse text-blue-400"
                        : "text-zinc-500"
                    }
                  />
                </button>

                {/* Female Option */}
                <button
                  type="button"
                  onClick={() =>
                    setGender((prev) =>
                      prev === "female" ? undefined : "female",
                    )
                  }
                  className={`flex-1 flex items-center justify-center h-full relative z-10 transition-all duration-300 rounded-xl cursor-pointer ${
                    gender === "female"
                      ? "text-pink-400 bg-pink-500/5"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                  title="Female"
                >
                  <Venus
                    size={18}
                    className={
                      gender === "female"
                        ? "animate-pulse text-pink-400"
                        : "text-zinc-500"
                    }
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 1: Full Name & Phone Number */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Full Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Xxxxx"
              value={name}
              onChange={(e) => {
                if (e.target.value.length <= 23) {
                  setName(e.target.value);
                }
              }}
              maxLength={23}
              className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Phone Number *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-zinc-500">
                <Phone size={15} />
              </span>
              <input
                type="tel"
                required
                placeholder="+0987654321"
                value={phone}
                onChange={(e) => {
                  const filtered = e.target.value.replace(/[^0-9+]/g, "");
                  if (filtered.length <= 13) {
                    setPhone(filtered);
                  }
                }}
                maxLength={13}
                className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* ROW 2: Fee & Admission Fee */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Monthly or Daily Fee */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              {planType === "monthly" ? "Monthly Fee *" : "Days Fee *"}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-zinc-500 font-semibold text-xs mt-0.5">
                ₹
              </span>
              {planType === "monthly" ? (
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9,]*"
                  required
                  placeholder="1000"
                  value={formatWithCommas(monthlyFee)}
                  onChange={(e) => {
                    const filtered = e.target.value.replace(/[^0-9]/g, "");
                    if (filtered.length <= 7) {
                      setMonthlyFee(filtered === "" ? "" : Number(filtered));
                    }
                  }}
                  className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl pl-8 pr-4 py-3 text-white text-sm outline-none transition"
                />
              ) : (
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9,]*"
                  required
                  placeholder="1000"
                  value={formatWithCommas(daysFee)}
                  onChange={(e) => {
                    const filtered = e.target.value.replace(/[^0-9]/g, "");
                    if (filtered.length <= 7) {
                      setDaysFee(filtered === "" ? "" : Number(filtered));
                    }
                  }}
                  className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl pl-8 pr-4 py-3 text-white text-sm outline-none transition"
                />
              )}
            </div>
          </div>

          {/* Admission Fee */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Admission Fee (Optional)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-zinc-500 font-semibold text-xs mt-0.5">
                ₹
              </span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9,]*"
                placeholder="0"
                value={formatWithCommas(admissionFee)}
                onChange={(e) => {
                  const filtered = e.target.value.replace(/[^0-9]/g, "");
                  if (filtered.length <= 9) {
                    setAdmissionFee(filtered === "" ? "" : Number(filtered));
                  }
                }}
                className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl pl-8 pr-4 py-3 text-white text-sm outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* ROW 3: Subscription Plan Details Inner Section */}
        <div className="bg-zinc-900/50 p-5 rounded-[22px] space-y-5">
          <label className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest block">
            Subscription Plan *
          </label>

          {/* Switcher tabs */}
          <div className="grid grid-cols-2 gap-2 bg-zinc-950/80 border border-zinc-900 p-1.5 rounded-xl">
            <button
              type="button"
              onClick={() => setPlanType("monthly")}
              className={`py-3 px-4 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                planType === "monthly"
                  ? "bg-blue-600 text-white shadow"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-850"
              }`}
            >
              MONTHLY PLAN
            </button>
            <button
              type="button"
              onClick={() => setPlanType("days")}
              className={`py-3 px-4 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                planType === "days"
                  ? "bg-blue-600 text-white shadow"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-850"
              }`}
            >
              DAYS PLAN
            </button>
          </div>

          {/* Plan Duration input */}
          {planType === "monthly" ? (
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                {isMonthEndToMonthEnd
                  ? "Plan Duration (Monthly to Monthly) *"
                  : "Plan Duration (In Months) *"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9,]*"
                  required
                  placeholder="1"
                  value={months}
                  onChange={(e) => {
                    const filtered = e.target.value.replace(/[^0-9]/g, "");
                    if (filtered.length <= 3) {
                      const numVal = filtered === "" ? "" : Number(filtered);
                      if (numVal === "" || numVal >= 0) {
                        setMonths(numVal);
                      }
                    }
                  }}
                  maxLength={3}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setIsMonthEndToMonthEnd(!isMonthEndToMonthEnd)}
                  className={`absolute right-1.5 top-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${isMonthEndToMonthEnd ? "bg-blue-600/20 text-blue-400" : "bg-transparent text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"}`}
                  title="Month End to Month End"
                >
                  <motion.div
                    animate={{
                      rotate: isMonthEndToMonthEnd ? 360 : 0,
                      scale: isMonthEndToMonthEnd
                        ? [1, 1.2, 0.9, 1.1, 1]
                        : [1, 1.2, 0.9, 1.1, 1],
                    }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                  >
                    <RefreshCw size={21} />
                  </motion.div>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Plan Duration (In Days) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9,]*"
                required
                placeholder="30"
                value={tenure}
                onChange={(e) => {
                  const filtered = e.target.value.replace(/[^0-9]/g, "");
                  if (filtered.length <= 5) {
                    const numVal = filtered === "" ? "" : Number(filtered);
                    if (numVal === "" || numVal >= 0) {
                      setTenure(numVal);
                    }
                  }
                }}
                maxLength={5}
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition"
              />
            </div>
          )}

          {/* Preview Calculated Dates Details Table */}
          {(() => {
            const { startDateFormatted, endDateFormatted, totalDays } =
              getCalculatedEndDate();
            return (
              <div className="bg-zinc-950/80 border border-zinc-900/80 p-5 rounded-xl space-y-3 text-slate-300">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-400 font-medium">
                    Registration date:
                  </span>
                  <span className="font-mono text-zinc-200 font-bold">
                    {startDateFormatted}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-400 font-medium">Valid Till:</span>
                  <span className="font-mono text-red-400 font-bold">
                    {endDateFormatted}
                  </span>
                </div>
                {planType === "monthly" && (
                  <div className="flex justify-between items-center text-xs border-t border-zinc-900/60 pt-3">
                    <span className="text-zinc-400 font-medium">Days:</span>
                    <span className="font-mono text-zinc-200 font-bold">
                      {totalDays} Days
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Metadata Section */}
        <div className="space-y-4 pt-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Metadata
            </label>
            {metadata.length < 3 && (
              <button
                type="button"
                onClick={handleAddMetadata}
                className="bg-blue-500 hover:bg-blue-600 text-white p-1.5 rounded-md transition"
                title="Add Metadata"
              >
                <Plus size={16} strokeWidth={3} />
              </button>
            )}
          </div>

          <AnimatePresence>
            {metadata.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="flex items-center gap-2 md:gap-3"
              >
                <input
                  type="text"
                  placeholder="Key"
                  value={item.key}
                  maxLength={8}
                  onChange={(e) =>
                    handleMetadataChange(index, "key", e.target.value)
                  }
                  className="flex-1 min-w-0 bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-lg md:rounded-xl px-3 md:px-4 py-2 md:py-3 text-white text-xs md:text-sm outline-none transition"
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={item.value}
                  maxLength={18}
                  onChange={(e) =>
                    handleMetadataChange(index, "value", e.target.value)
                  }
                  className="flex-1 min-w-0 bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-lg md:rounded-xl px-3 md:px-4 py-2 md:py-3 text-white text-xs md:text-sm outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveMetadata(index)}
                  className="bg-red-500 hover:bg-red-600 text-white p-2 md:p-3 rounded-lg md:rounded-xl transition shrink-0 flex items-center justify-center"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4 md:w-[18px] md:h-[18px]" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 active:scale-99 transition flex items-center justify-center gap-2 text-white font-bold py-4 px-4 rounded-xl cursor-pointer shadow-lg shadow-blue-900/20 mt-6"
        >
          <UserPlus size={18} />
          Create Member Subscription
        </button>
      </form>
    </div>
  );
}
