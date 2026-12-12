import React from 'react';
import { Check, Clock, Store, Truck } from 'lucide-react';
import type { FulfilmentType, OrderStatus, OrderTimelineEvent } from '../../types';
import { formatDateTime } from '../../utils/format';

export const DELIVERY_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Dispatched',
  'Delivered',
];

export const PICKUP_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Collected',
];

interface OrderTimelineProps {
  fulfilmentType: FulfilmentType;
  currentStatus: OrderStatus;
  timeline: OrderTimelineEvent[];
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  fulfilmentType,
  currentStatus,
  timeline,
}) => {
  const steps = fulfilmentType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentIdx = steps.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {/* Horizontal Progress Stepper */}
      <div className="relative flex items-center justify-between overflow-x-auto pb-2">
        {steps.map((step, idx) => {
          const completed = currentIdx >= idx;
          const isCurrent = currentIdx === idx;
          return (
            <div key={step} className="flex-1 min-w-[90px] flex flex-col items-center relative">
              {idx > 0 && (
                <div
                  className={`absolute top-4 right-1/2 w-full h-1 -z-0 ${
                    currentIdx >= idx ? 'bg-[#0866E8]' : 'bg-slate-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  completed
                    ? 'bg-[#0866E8] border-[#0866E8] text-white shadow-sm'
                    : 'bg-white border-slate-300 text-slate-400'
                } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}
              >
                {completed ? <Check className="w-4 h-4" /> : idx + 1}
              </div>
              <span
                className={`mt-2 text-xs text-center font-medium leading-tight ${
                  completed ? 'text-[#10264A] font-semibold' : 'text-slate-400'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>

      {/* Detailed Event Log */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {fulfilmentType === 'pickup' ? (
            <Store className="w-4 h-4 text-[#FF6B00]" />
          ) : (
            <Truck className="w-4 h-4 text-[#0866E8]" />
          )}
          <span>Fulfilment Activity Log</span>
        </div>
        <div className="space-y-3">
          {[...timeline].reverse().map((ev, i) => (
            <div key={i} className="flex items-start gap-3 text-sm">
              <div className="mt-1 w-2 h-2 rounded-full bg-[#0866E8] shrink-0" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#10264A]">{ev.status}</span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDateTime(ev.timestamp)}
                  </span>
                </div>
                <p className="text-slate-600 text-xs mt-0.5">{ev.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
