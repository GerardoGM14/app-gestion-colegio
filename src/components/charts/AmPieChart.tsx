import React, { useLayoutEffect, useRef } from 'react';
import * as am5 from "@amcharts/amcharts5";
import * as am5percent from "@amcharts/amcharts5/percent";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";

interface AmPieChartProps {
  data: any[];
  categoryField: string;
  valueField: string;
  title?: string;
}

export const AmPieChart: React.FC<AmPieChartProps> = ({ data, categoryField, valueField, title }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let root = am5.Root.new(chartRef.current!);

    root.setThemes([
      am5themes_Animated.new(root)
    ]);

    let chart = root.container.children.push(am5percent.PieChart.new(root, {
      layout: root.verticalLayout
    }));

    let series = chart.series.push(am5percent.PieSeries.new(root, {
      valueField: valueField,
      categoryField: categoryField,
      alignLabels: false
    }));
    
    series.labels.template.set("forceHidden", true);
    series.ticks.template.set("forceHidden", true);

    series.data.setAll(data);
    series.appear(1000, 100);
    
    let legend = chart.children.push(am5.Legend.new(root, {
      centerX: am5.percent(50),
      x: am5.percent(50),
      marginTop: 15,
      marginBottom: 15
    }));
    
    legend.data.setAll(series.dataItems);

    return () => {
      root.dispose();
    };
  }, [data, categoryField, valueField]);

  return (
    <div className="w-full h-[400px]">
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
      <div ref={chartRef} className="w-full h-full" />
    </div>
  );
};
