import React, { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { KLineData } from '@/types';
import { calculateMA } from '@/utils/calculation';

interface GoldPriceChartProps {
  data: KLineData[];
  period?: 'day' | 'week' | 'month';
  height?: number;
}

const GoldPriceChart: React.FC<GoldPriceChartProps> = ({ data, height = 400 }) => {
  const chartRef = useRef<ReactECharts>(null);

  const dates = data.map((d) => d.time);
  const klineData = data.map((d) => [d.open, d.close, d.low, d.high]);
  const volumes = data.map((d, i) => ({
    value: d.volume,
    itemStyle: {
      color: d.close >= d.open ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)',
    },
  }));

  const ma5 = calculateMA(data, 5);
  const ma10 = calculateMA(data, 10);
  const ma20 = calculateMA(data, 20);

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    animation: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
      backgroundColor: 'rgba(10, 22, 40, 0.95)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
      textStyle: {
        color: '#e2e8f0',
      },
      formatter: (params: any) => {
        const kline = params.find((p: any) => p.seriesName === 'K线');
        if (!kline) return '';
        const [open, close, low, high] = kline.data;
        return `
          <div style="padding: 8px;">
            <div style="font-weight: 600; margin-bottom: 8px; color: #f59e0b;">${kline.axisValue}</div>
            <div>开盘: <span style="color: ${close >= open ? '#10B981' : '#EF4444'}">¥${open}</span></div>
            <div>收盘: <span style="color: ${close >= open ? '#10B981' : '#EF4444'}">¥${close}</span></div>
            <div>最高: <span style="color: #10B981">¥${high}</span></div>
            <div>最低: <span style="color: #EF4444">¥${low}</span></div>
          </div>
        `;
      },
    },
    legend: {
      data: ['K线', 'MA5', 'MA10', 'MA20', '成交量'],
      top: 0,
      right: 0,
      textStyle: {
        color: '#94a3b8',
        fontSize: 12,
      },
    },
    grid: [
      {
        left: '3%',
        right: '3%',
        top: '10%',
        height: '60%',
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      {
        left: '3%',
        right: '3%',
        top: '78%',
        height: '15%',
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    ],
    xAxis: [
      {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
        splitLine: { show: false },
        gridIndex: 0,
      },
      {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
        axisLabel: { show: false },
        splitLine: { show: false },
        gridIndex: 1,
      },
    ],
    yAxis: [
      {
        type: 'value',
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#64748b', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } },
        gridIndex: 0,
      },
      {
        type: 'value',
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: { show: false },
        gridIndex: 1,
      },
    ],
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: [0, 1],
        start: 50,
        end: 100,
      },
      {
        show: true,
        xAxisIndex: [0, 1],
        type: 'slider',
        bottom: 0,
        height: 20,
        start: 50,
        end: 100,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        fillerColor: 'rgba(245, 158, 11, 0.2)',
        handleStyle: {
          color: '#f59e0b',
        },
        textStyle: {
          color: '#64748b',
        },
      },
    ],
    series: [
      {
        name: 'K线',
        type: 'candlestick',
        data: klineData,
        xAxisIndex: 0,
        yAxisIndex: 0,
        itemStyle: {
          color: '#10B981',
          color0: '#EF4444',
          borderColor: '#10B981',
          borderColor0: '#EF4444',
        },
      },
      {
        name: 'MA5',
        type: 'line',
        data: ma5,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, color: '#f59e0b' },
        xAxisIndex: 0,
        yAxisIndex: 0,
      },
      {
        name: 'MA10',
        type: 'line',
        data: ma10,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, color: '#3b82f6' },
        xAxisIndex: 0,
        yAxisIndex: 0,
      },
      {
        name: 'MA20',
        type: 'line',
        data: ma20,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, color: '#a855f7' },
        xAxisIndex: 0,
        yAxisIndex: 0,
      },
      {
        name: '成交量',
        type: 'bar',
        data: volumes,
        xAxisIndex: 1,
        yAxisIndex: 1,
      },
    ],
  };

  return (
    <div className="w-full">
      <ReactECharts
        ref={chartRef}
        option={option}
        style={{ height }}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
};

export default GoldPriceChart;
