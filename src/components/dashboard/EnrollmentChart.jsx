import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const EnrollmentChart = ({ data = [] }) => {
    const chartData = {
        labels: data.length > 0 ? data.map(item => item.month) : ['No Data'],
        datasets: [{
            label: 'New Enrollments',
            data: data.length > 0 ? data.map(item => item.count) : [0],
            backgroundColor: 'rgba(78, 115, 223, 0.8)', // Primary blue
            borderColor: 'rgba(78, 115, 223, 1)',
            borderWidth: 1,
            borderRadius: 5,
            maxBarThickness: 50, 
        }],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true, position: 'top' },
            title: { display: false }
        },
        scales: { 
            y: { 
                beginAtZero: true, 
                ticks: { stepSize: 50, color: '#858796' },
                grid: { color: '#eaecf4' }
            },
            x: {
                ticks: { color: '#858796' },
                grid: { display: false }
            }
        },
    
        barPercentage: 0.5,
        categoryPercentage: 0.5
    };

    return (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', height: '350px' }}>
            <h3 style={{ marginBottom: '15px', color: '#5a5c69', fontSize: '16px' }}>Monthly Enrollment Trends</h3>
            <div style={{ height: '270px' }}>
                <Bar data={chartData} options={options} />
            </div>
        </div>
    );
};

export default EnrollmentChart;