import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="card card--hero">
        <div style={{ textAlign: 'center' }}>
          <h1 className="card__section-title" style={{ marginBottom: 'var(--space-4)' }}>
            Our Mission 🎯
          </h1>
          <p style={{ 
            fontSize: 'var(--text-xl)', 
            color: 'var(--gray-600)', 
            marginBottom: 'var(--space-6)',
            maxWidth: '700px',
            margin: '0 auto var(--space-6)',
            lineHeight: 1.6
          }}>
            Empowering global communication through real-time voice practice and expert guidance. 
            We believe everyone deserves the opportunity to express themselves confidently and connect meaningfully with others.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 'var(--space-8)',
        marginBottom: 'var(--space-12)'
      }}>
        {/* What We Do */}
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>🎙️</div>
            <h2 style={{ 
              fontSize: 'var(--text-2xl)', 
              fontWeight: 700, 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-4)' 
            }}>
              What We Do
            </h2>
            <p style={{ 
              color: 'var(--gray-600)', 
              lineHeight: 1.6, 
              fontSize: 'var(--text-base)' 
            }}>
              We provide a platform for real-time voice communication where learners can practice speaking, 
              participate in debates, and improve their communication skills with expert teachers from around the world.
            </p>
          </div>
        </div>

        {/* Why We Exist */}
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>🌍</div>
            <h2 style={{ 
              fontSize: 'var(--text-2xl)', 
              fontWeight: 700, 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-4)' 
            }}>
              Why We Exist
            </h2>
            <p style={{ 
              color: 'var(--gray-600)', 
              lineHeight: 1.6, 
              fontSize: 'var(--text-base)' 
            }}>
              Speaking skills are crucial for personal and professional success, yet many people lack opportunities 
              to practice in a supportive environment. We bridge this gap by connecting learners with qualified teachers.
            </p>
          </div>
        </div>

        {/* Our Vision */}
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>🚀</div>
            <h2 style={{ 
              fontSize: 'var(--text-2xl)', 
              fontWeight: 700, 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-4)' 
            }}>
              Our Vision
            </h2>
            <p style={{ 
              color: 'var(--gray-600)', 
              lineHeight: 1.6, 
              fontSize: 'var(--text-base)' 
            }}>
              To create a global community where anyone can confidently express themselves, participate in meaningful 
              discussions, and develop the communication skills needed to succeed in our interconnected world.
            </p>
          </div>
        </div>
      </div>

      {/* Key Features */}
      <div className="card" style={{ marginBottom: 'var(--space-12)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h2 className="card__section-title">
            How We Help You Succeed
          </h2>
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 'var(--space-6)'
        }}>
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>⏱️</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Real-Time Practice
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              Join live voice rooms and practice speaking in real-time with immediate feedback
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>👨‍🏫</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Expert Teachers
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              Learn from qualified, approved teachers who provide personalized guidance and feedback
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>📊</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Progress Tracking
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              Monitor your speaking time, achievements, and improvement over time
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>🏆</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Achievements
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              Earn certificates and recognition for your progress and milestones
            </p>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="card" style={{ marginBottom: 'var(--space-12)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h2 className="card__section-title">
            Our Core Values
          </h2>
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'var(--space-6)'
        }}>
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>🤝</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Inclusivity
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              We welcome learners from all backgrounds, skill levels, and cultures to practice and grow together
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>💡</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Innovation
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              We continuously improve our platform with cutting-edge technology to enhance the learning experience
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>🎯</div>
            <h3 style={{ 
              color: 'var(--gray-800)', 
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--text-lg)',
              fontWeight: 600
            }}>
              Excellence
            </h3>
            <p style={{ 
              color: 'var(--gray-600)', 
              fontSize: 'var(--text-sm)', 
              lineHeight: 1.5,
              margin: 0 
            }}>
              We maintain high standards for our teachers and platform to ensure the best learning outcomes
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="card card--hero" style={{ textAlign: 'center' }}>
        <div>
          <h2 className="card__section-title" style={{ marginBottom: 'var(--space-4)' }}>
            Ready to Start Your Journey? 🚀
          </h2>
          <p style={{ 
            fontSize: 'var(--text-lg)', 
            color: 'var(--gray-600)', 
            marginBottom: 'var(--space-6)',
            maxWidth: '500px',
            margin: '0 auto var(--space-6)',
            lineHeight: 1.6
          }}>
            Join our community of learners who are improving their communication skills every day
          </p>
          <div style={{
            display: 'flex',
            gap: 'var(--space-4)',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button 
              className="btn btn--primary"
              onClick={() => navigate('/register')}
              style={{ padding: 'var(--space-3) var(--space-6)' }}
            >
              Get Started Today
            </button>
            <button 
              className="btn btn--outline"
              onClick={() => navigate('/')}
              style={{ padding: 'var(--space-3) var(--space-6)' }}
            >
              Explore Voice Rooms
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
