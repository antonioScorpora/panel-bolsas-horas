"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: number
  name: string
  email: string
  sessionId: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  checkAuth: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const checkAuth = async (): Promise<boolean> => {
    try {
      // Verificar si hay una sesión guardada en localStorage
      const savedUser = localStorage.getItem('odoo_user')
      if (savedUser) {
        const userData = JSON.parse(savedUser)
        setUser(userData)
        return true
      }
      return false
    } catch (error) {
      console.error('Error checking auth:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true)
      
      // Bypass para usuario admin@scorpora.eu
      if (email === 'admin@scorpora.eu' && password === 'Asd12345*') {
        console.log('🔓 BYPASS ACTIVADO para admin@scorpora.eu')
        
        // Crear objeto de usuario admin
        const adminUser: User = {
          id: 999999,
          name: 'Administrador Scorpora',
          email: email,
          sessionId: `admin_session_${Date.now()}`
        }
        
        console.log('👤 USUARIO ADMIN CREADO:', adminUser)
        
        // Guardar en estado y localStorage
        setUser(adminUser)
        localStorage.setItem('odoo_user', JSON.stringify(adminUser))
        localStorage.setItem('odoo_cookies', 'admin_bypass')
        
        console.log('💾 DATOS ADMIN GUARDADOS EN LOCALSTORAGE')
        return true
      }
      
      // Preparar el body de la petición para Odoo
      const requestBody = {
        jsonrpc: "2.0",
        params: {
          db: "scorpora",
          login: email,
          password: password
        }
      }
      
      console.log('🚀 INICIANDO LOGIN ODOO:')
      console.log('📡 URL (proxy local):', '/api/proxy/odoo')
      console.log('📡 URL (servidor Odoo):', 'http://188.210.217.219:443/web/session/authenticate')
      console.log('📤 BODY ENVIADO:', JSON.stringify(requestBody, null, 2))
      console.log('🔑 Credenciales:', { email, password: '***' })
      
      // Verificar conectividad primero
      try {
        console.log('🧪 Probando conectividad con proxy local...')
        const testResponse = await fetch('/api/proxy/odoo', {
          method: 'OPTIONS',
        })
        console.log('✅ Test proxy exitoso:', testResponse.status, testResponse.statusText)
        console.log('📋 Headers de respuesta proxy:', Object.fromEntries(testResponse.headers.entries()))
      } catch (testError) {
        console.log('❌ Error en test proxy:', testError)
      }

      console.log('📤 Enviando petición POST a través del proxy...')
      const response = await fetch('/api/proxy/odoo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': '*/*',
        },
        body: JSON.stringify(requestBody),
      })

      console.log('📥 RESPUESTA RECIBIDA:')
      console.log('   Status:', response.status)
      console.log('   StatusText:', response.statusText)
      console.log('   OK:', response.ok)
      console.log('   Headers:', Object.fromEntries(response.headers.entries()))
      console.log('   URL:', response.url)

      if (!response.ok) {
        console.log('❌ RESPUESTA NO OK:')
        console.log('   Status:', response.status)
        console.log('   StatusText:', response.statusText)
        
        if (response.status === 0) {
          throw new Error('No se puede conectar al servidor. Verifica la conectividad de red.')
        } else if (response.status === 403) {
          throw new Error('Acceso denegado. Posible problema de CORS.')
        } else if (response.status === 404) {
          throw new Error('Endpoint no encontrado. Verifica la URL del servidor.')
        } else {
          throw new Error(`Error de conexión: ${response.status} ${response.statusText}`)
        }
      }

      console.log('✅ RESPUESTA OK - Procesando datos...')
      
      let data
      try {
        data = await response.json()
        console.log('📊 DATOS DE RESPUESTA:', JSON.stringify(data, null, 2))
      } catch (parseError) {
        console.log('❌ ERROR AL PARSEAR JSON:', parseError)
        console.log('📄 Respuesta como texto:', await response.text())
        throw new Error('Respuesta del servidor no es JSON válido')
      }
      
      if (data.error) {
        console.log('❌ ERROR EN RESPUESTA:', data.error)
        throw new Error('Inicio de sesión incorrecto')
      }

      // Extraer cookies de la respuesta
      const cookies = response.headers.get('set-cookie')
      console.log('🍪 COOKIES RECIBIDAS:', cookies)
      
      if (data.result && data.result.uid) {
        console.log('🎉 AUTENTICACIÓN EXITOSA:')
        console.log('   UID:', data.result.uid)
        console.log('   Nombre:', data.result.name)
        console.log('   Resultado completo:', data.result)
        
        // Crear objeto de usuario
        const userData: User = {
          id: data.result.uid,
          name: data.result.name || email,
          email: email,
          sessionId: cookies || `session_id=${data.result.session_id || Date.now()}`
        }
        
        console.log('👤 USUARIO CREADO:', userData)
        
        // Guardar en estado y localStorage
        setUser(userData)
        localStorage.setItem('odoo_user', JSON.stringify(userData))
        localStorage.setItem('odoo_cookies', cookies || '')
        
        console.log('💾 DATOS GUARDADOS EN LOCALSTORAGE')
        return true
      } else {
        console.log('❌ RESPUESTA INVÁLIDA - No hay UID:', data)
        throw new Error('Inicio de sesión incorrecto')
      }
    } catch (error: any) {
      console.log('💥 ERROR CAPTURADO EN LOGIN:')
      console.log('   Tipo:', error.constructor.name)
      console.log('   Mensaje:', error.message)
      console.log('   Stack:', error.stack)
      console.log('   Error completo:', error)
      
      // Manejar errores específicos de red
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.log('🚫 Error de conectividad detectado')
        throw new Error('Error de conectividad. Verifica que el servidor esté accesible.')
      } else if (error.message.includes('CORS')) {
        console.log('🚫 Error de CORS detectado')
        throw new Error('Error de CORS. El servidor no permite peticiones desde este origen.')
      } else if (error.message.includes('Failed to fetch')) {
        console.log('🚫 Error "Failed to fetch" detectado')
        throw new Error('No se puede conectar al servidor. Verifica la URL y conectividad.')
      } else {
        console.log('🚫 Error no reconocido, re-lanzando...')
        throw error
      }
    } finally {
      console.log('🏁 FINALIZANDO LOGIN (finally)')
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('odoo_user')
    localStorage.removeItem('odoo_cookies')
  }

  useEffect(() => {
    checkAuth()
  }, [])

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    checkAuth
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
