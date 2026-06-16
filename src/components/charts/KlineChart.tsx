"use client";

import { createChart, ColorType, ISeriesApi, CandlestickData, CandlestickSeries } from "lightweight-charts";
import { useEffect, useMemo, useRef } from "react";

type Props = {
  data: CandlestickData[];
};

export function KlineChart({ data }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const normalizedData = useMemo(() => data, [data]);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#FFFFFF" },
        textColor: "#393C41",
      },
      grid: {
        horzLines: { color: "#EEEEEE" },
        vertLines: { color: "#EEEEEE" },
      },
      rightPriceScale: {
        borderColor: "#EEEEEE",
      },
      timeScale: {
        borderColor: "#EEEEEE",
      },
      localization: {
        locale: "en-US",
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#3E6AE1",
      downColor: "#171A20",
      borderVisible: false,
      wickUpColor: "#3E6AE1",
      wickDownColor: "#171A20",
    });
    seriesRef.current = series;
    series.setData([]);
    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver(() => {
      if (!containerRef.current) return;
      chart.applyOptions({
        width: containerRef.current.clientWidth,
        height: 460,
      });
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, []);

  useEffect(() => {
    seriesRef.current?.setData(normalizedData);
  }, [normalizedData]);

  return <div ref={containerRef} className="h-[460px] w-full rounded-[12px] bg-white" />;
}
