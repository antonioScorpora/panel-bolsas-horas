import { NextRequest, NextResponse } from 'next/server';

const ODOO_BASE_URL = 'http://188.210.217.219:443';
const ODOO_AUTH_URL = `${ODOO_BASE_URL}/web/session/authenticate`;
const ODOO_API_URL = `${ODOO_BASE_URL}/web/dataset/search_read`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;

    if (action === 'authenticate') {
      // Autenticación
      const authResponse = await fetch(ODOO_AUTH_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          params: {
            db: "scorpora",
            login: "a.canizares@scorpora.eu",
            password: "Wy7a80w%"
          }
        }),
      });

      if (!authResponse.ok) {
        throw new Error(`HTTP error! status: ${authResponse.status}`);
      }

      const authData = await authResponse.json();
      
      // Extraer cookies de la respuesta de autenticación
      const cookies = authResponse.headers.get('set-cookie');
      
      // Hacer la petición a la API de Odoo con las cookies
      const apiResponse = await fetch(ODOO_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(cookies && { 'Cookie': cookies }),
        },
        body: JSON.stringify(data),
      });

      if (!apiResponse.ok) {
        throw new Error(`HTTP error! status: ${apiResponse.status}`);
      }

      const result = await apiResponse.json();
      
      return NextResponse.json(result, {
        headers: {
          'Set-Cookie': cookies || '',
        },
      });
    } else {
      // Petición directa a la API
      const apiResponse = await fetch(ODOO_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!apiResponse.ok) {
        throw new Error(`HTTP error! status: ${apiResponse.status}`);
      }

      const result = await apiResponse.json();
      return NextResponse.json(result);
    }
  } catch (error) {
    console.error('Error in Odoo API proxy:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}
