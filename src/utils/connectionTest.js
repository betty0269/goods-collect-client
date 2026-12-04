// 연결 테스트 유틸리티
import { apiUrl } from '../config/environment';

export const testConnection = async () => {
  try {
    console.log('🔍 Testing connection to:', apiUrl);
    
    const response = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('✅ Connection successful:', data);
    return { success: true, data };
    
  } catch (error) {
    console.error('❌ Connection failed:', error);
    return { 
      success: false, 
      error: error.message,
      apiUrl 
    };
  }
};

