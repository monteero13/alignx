"use client";

import React from "react";
import { 
  Button, 
  Switch, 
  Slider, 
  RadioGroup, 
  Radio, 
  Chip,
  Card,
  CardBody
} from "@heroui/react";
import { 
  Play, 
  Zap, 
  ShieldCheck, 
  Settings2, 
  Cpu, 
  Layers, 
  Activity,
  Box
} from "lucide-react";
import { TranslationObject } from "@/lib/i18n";

interface MainSidebarProps {
  t: TranslationObject;
  runAlignment: () => void;
  isAligning: boolean;
  canAlign: boolean;
}

const MainSidebar = ({ t, runAlignment, isAligning, canAlign }: MainSidebarProps) => {
  return (
    <aside className="w-[300px] bg-white border-r border-border flex flex-col h-full overflow-y-auto font-sans p-6 gap-8">
      {/* PIPELINE SECTION */}
      <div className="space-y-4">
        <h4 className="text-[11px] font-black text-slate-400 tracking-[1.5px] uppercase">{t.config.pipeline}</h4>
        <RadioGroup
          defaultValue="cascada"
          classNames={{
            wrapper: "gap-3",
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Radio 
              value="cascada"
              classNames={{
                base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-2xl gap-4 p-4 border-2 border-transparent data-[selected=true]:border-primary transition-all w-full",
                label: "w-full"
              }}
            >
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-black">{t.config.cascaded}</span>
                <span className="text-[10px] text-muted-foreground font-bold">{t.config.cascaded_desc}</span>
              </div>
            </Radio>
            <Radio 
              value="ensamble"
              classNames={{
                base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-2xl gap-4 p-4 border-2 border-transparent data-[selected=true]:border-primary transition-all w-full",
                label: "w-full"
              }}
            >
               <div className="flex flex-col gap-1">
                <span className="text-[13px] font-black">{t.config.ensemble}</span>
                <span className="text-[10px] text-muted-foreground font-bold">{t.config.ensemble_desc}</span>
              </div>
            </Radio>
          </div>
        </RadioGroup>
      </div>

      {/* LOGICAL VALIDATION SECTION */}
      <div className="space-y-4">
        <h4 className="text-[11px] font-black text-slate-400 tracking-[1.5px] uppercase">{t.config.validation}</h4>
        <Card className="shadow-none border border-slate-100 bg-slate-50/50 rounded-2xl">
          <CardBody className="p-4 flex flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[12px] font-black text-slate-900">{t.config.reasoner}</span>
                <span className="text-[10px] text-muted-foreground font-bold">{t.config.reasoner_desc}</span>
              </div>
            </div>
            <Switch defaultSelected color="primary" size="sm" />
          </CardBody>
        </Card>
      </div>

      {/* SIMILARITY THRESHOLD SECTION */}
      <div className="space-y-6">
        <h4 className="text-[11px] font-black text-slate-400 tracking-[1.5px] uppercase">{t.config.threshold}</h4>
        <div className="px-1">
          <Slider 
             label={t.config.min_confidence}
             step={1} 
             maxValue={100} 
             minValue={1} 
             defaultValue={70}
             getValue={(value) => `${value}%`}
             color="primary"
             classNames={{
               label: "text-[12px] font-bold text-slate-500",
               value: "text-[14px] font-black text-primary",
               filler: "bg-primary",
               thumb: "bg-primary shadow-lg ring-2 ring-white",
             }}
             showSteps={false}
          />
          <div className="flex justify-between mt-2 px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.config.permissive}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.config.strict}</span>
          </div>
        </div>
      </div>

      {/* ACTIVE MODEL INFO */}
      <div className="space-y-4">
        <h4 className="text-[11px] font-black text-slate-400 tracking-[1.5px] uppercase">{t.config.active_model}</h4>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Cpu className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-600">{t.config.core}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Layers className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-600">{t.config.embeddings}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Activity className="w-4 h-4 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-600">{t.config.latency}</span>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6">
        <Button 
          onPress={runAlignment}
          isLoading={isAligning}
          disabled={!canAlign || isAligning}
          className="w-full h-14 bg-primary text-white font-black uppercase tracking-[2px] rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          startContent={!isAligning && <Play className="w-5 h-5 fill-current" />}
        >
          {t.workspace.execute}
        </Button>
      </div>
    </aside>
  );
};

export default MainSidebar;
