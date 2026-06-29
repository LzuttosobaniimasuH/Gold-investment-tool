import React from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';

interface GaugeChartProps {
  value: number;
  title: string;
  height?: number;
}

const GaugeChart: React.FC<GaugeChartProps> = ({ value, title, height = 180 }) => {
  const getColor = (val: number) => {
    if (val >= 70) return '#10B981';
    if (val >= 40) return '#f59e0b';
    return '#EF4444';
  };

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        splitNumber: 10,
        radius: '90%',
        itemStyle: {
          color: getColor(value),
          shadowColor: getColor(value),
          shadowBlur: 10,
        },
        progress: {
          show: true,
          width: 12,
        },
        pointer: {
          show: false,
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: [[1, 'rgba(255, 255, 255, 0.1)']],
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        axisLabel: {
          show: false,
        },
        anchor: {
          show: false,
        },
        title: {
          show: true,
          offsetCenter: [0, '70%'],
          fontSize: 14,
          color: '#94a3b8',
        },
        detail: {
          valueAnimation: true,
          fontSize: 32,
          fontWeight: 'bold',
          offsetCenter: [0, '0%'],
          formatter: '{value}',
          color: getColor(value),
        },
        data: [
          {
            value: value,
            name: title,
          },
        ],
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height }}
      opts={{ renderer: 'canvas' }}
    />
  );
};

export default GaugeChart;
