import React from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';

interface MiniChartProps {
  data: number[];
  isUp: boolean;
  height?: number;
  width?: number;
}

const MiniChart: React.FC<MiniChartProps> = ({ data, isUp, height = 60, width = 120 }) => {
  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    grid: {
      left: 0,
      right: 0,
      top: 5,
      bottom: 5,
    },
    xAxis: {
      type: 'category',
      show: false,
      data: data.map((_, i) => i),
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    series: [
      {
        type: 'line',
        data: data,
        smooth: true,
        symbol: 'none',
        lineStyle: {
          width: 2,
          color: isUp ? '#10B981' : '#EF4444',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: isUp ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)' },
            { offset: 1, color: isUp ? 'rgba(16, 185, 129, 0)' : 'rgba(239, 68, 68, 0)' },
          ]),
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height, width }}
      opts={{ renderer: 'canvas' }}
    />
  );
};

export default MiniChart;
