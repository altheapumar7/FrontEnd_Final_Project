import React from 'react';
import { Doughnut } from 'react-chartjs-2'; 
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const CourseDistribution = ({ data = [] }) => {
    const chartData = {
        labels: data.length > 0 ? data.map(item => item.course_name) : ['No Courses'],
        datasets: [{
            label: 'Number of Students',
            data: data.length > 0 ? data.map(item => item.count) : [1],
            backgroundColor: [
                '#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', 
                '#5a5c69', '#6610f2', '#6f42c1', '#e83e8c', '#fd7e14'
            ],
            borderWidth: 2,
            borderColor: '#ffffff',
            borderRadius: 5,      
            cutout: '70%',        
            hoverOffset: 15,
        }],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { 
                position: 'bottom',
                labels: {
                    usePointStyle: true, 
                    padding: 20,
                    font: { size: 11 }
                }
            },
            title: { 
                display: true, 
                text: 'Student Distribution per Course',
                font: { size: 16, weight: 'bold' },
                padding: { bottom: 20 }
            }
        }
    };

    return (
        <div style={{ height: '350px', backgroundColor: '#fff', padding: '15px', borderRadius: '15px' }}>
            {data.length > 0 ? (
                <Doughnut data={chartData} options={options} />
            ) : (
                <p style={{ textAlign: 'center', color: '#94a3b8', paddingTop: '50px' }}>No Course Data</p>
            )}
        </div>
    );
};

export default CourseDistribution;