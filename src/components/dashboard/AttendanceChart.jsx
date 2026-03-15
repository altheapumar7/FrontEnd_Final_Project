import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const AttendanceChart = ({ data: attendanceData }) => {

    const filteredData = attendanceData?.filter(item => item.attendance_count > 0) || [];
    const getChartData = () => {
        if (filteredData.length <= 30) {
            return {
                labels: filteredData.map(item => item.date),
                values: filteredData.map(item => item.attendance_count),
            };
        }

        // Group by month, compute average attendance per month
        const monthMap = {};
        filteredData.forEach(item => {
            const month = item.date.substring(0, 7); // "2024-06"
            if (!monthMap[month]) monthMap[month] = { total: 0, count: 0 };
            monthMap[month].total += item.attendance_count;
            monthMap[month].count += 1;
        });

        const labels = Object.keys(monthMap).map(m => {
            const [year, month] = m.split('-');
            return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        });

        const values = Object.values(monthMap).map(m => Math.round(m.total / m.count));

        return { labels, values };
    };

    const { labels, values } = getChartData();

    const chartData = {
        labels: labels.length > 0 ? labels : ['No Data'],
        datasets: [
            {
                label: 'Avg. Attendance',
                data: values.length > 0 ? values : [0],
                fill: true,
                backgroundColor: 'rgba(79, 70, 229, 0.08)',
                borderColor: '#4f46e5',
                pointBackgroundColor: '#4f46e5',
                pointRadius: labels.length <= 12 ? 4 : 2,
                pointHoverRadius: 6,
                tension: 0.4,
                borderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: { size: 11 },
                    color: '#274581',
                    boxWidth: 12,
                },
            },
            tooltip: {
                callbacks: {
                    
                    afterLabel: (context) => {
                        if (filteredData.length <= 30) {
                            const item = filteredData[context.dataIndex];
                            if (item?.description) return `📌 ${item.description}`;
                        }
                        return '';
                    },
                },
            },
        },
        scales: {
            x: {
                ticks: {
                    font: { size: 10 },
                    color: '#1c4080',
                    maxRotation: 45,
                    autoSkip: true,
                    maxTicksLimit: 12, 
                },
                grid: { display: false },
            },
            y: {
                beginAtZero: false,
                min: 300, 
                ticks: {
                    font: { size: 10 },
                    color: '#151616',
                },
                grid: {
                    color: 'rgba(0,0,0,0.05)',
                },
            },
        },
    };

    return (
        <div style={{ height: '250px' }}>
            <Line data={chartData} options={options} />
        </div>
    );
};

export default AttendanceChart;