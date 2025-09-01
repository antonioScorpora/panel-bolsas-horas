import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('🔄 PROXY: Recibida petición de login')
    console.log('📤 PROXY: Body recibido:', JSON.stringify(body, null, 2))
    
    // Reenviar la petición al servidor Odoo
    const odooResponse = await fetch('http://188.210.217.219:443/web/session/authenticate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': '*/*',
      },
      body: JSON.stringify(body),
    })
    
    console.log('📥 PROXY: Respuesta de Odoo:', odooResponse.status, odooResponse.statusText)
    
    if (!odooResponse.ok) {
      console.log('❌ PROXY: Error en respuesta de Odoo')
      return NextResponse.json(
        { error: 'Error del servidor Odoo' },
        { status: odooResponse.status }
      )
    }
    
    // Obtener la respuesta JSON de Odoo
    const odooData = await odooResponse.json()
    console.log('✅ PROXY: Datos de Odoo recibidos:', JSON.stringify(odooData, null, 2))
    
    // Obtener las cookies de la respuesta de Odoo
    const cookies = odooResponse.headers.get('set-cookie')
    console.log('🍪 PROXY: Cookies de Odoo:', cookies)
    
    // Crear la respuesta con los datos de Odoo
    const response = NextResponse.json(odooData)
    
    // Si hay cookies, agregarlas a la respuesta
    if (cookies) {
      response.headers.set('Set-Cookie', cookies)
    }
    
    console.log('✅ PROXY: Respuesta enviada al cliente')
    return response
    
  } catch (error) {
    console.error('💥 PROXY: Error:', error)
    return NextResponse.json(
      { error: 'Error interno del proxy' },
      { status: 500 }
    )
  }
}

// También manejamos OPTIONS para CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
    },
  })
}
