"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Wifi, WifiOff, Server, Globe, AlertTriangle, CheckCircle } from 'lucide-react'

export default function TestConnectionPage() {
  const [testResults, setTestResults] = useState<any[]>([])
  const [isTesting, setIsTesting] = useState(false)

  const testConnection = async () => {
    setIsTesting(true)
    setTestResults([])
    
    const tests = [
      {
        name: 'Test de conectividad básica',
        description: 'Verificar si el servidor responde',
        test: async () => {
          try {
            const response = await fetch('http://188.210.217.219:443/web/session/authenticate', {
              method: 'OPTIONS',
              mode: 'cors',
            })
            return { success: true, status: response.status, message: 'Servidor responde' }
          } catch (error: any) {
            return { success: false, error: error.message, message: 'Error de conectividad' }
          }
        }
      },
      {
        name: 'Test de método POST',
        description: 'Verificar si acepta peticiones POST',
        test: async () => {
          try {
            const response = await fetch('http://188.210.217.219:443/web/session/authenticate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                jsonrpc: "2.0",
                params: { db: "scorpora", login: "test", password: "test" }
              }),
            })
            return { success: true, status: response.status, message: 'POST aceptado' }
          } catch (error: any) {
            return { success: false, error: error.message, message: 'Error en POST' }
          }
        }
      },
      {
        name: 'Test de CORS',
        description: 'Verificar políticas de CORS',
        test: async () => {
          try {
            const response = await fetch('http://188.210.217.219:443/web/session/authenticate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              mode: 'cors',
              body: JSON.stringify({
                jsonrpc: "2.0",
                params: { db: "scorpora", login: "test", password: "test" }
              }),
            })
            return { success: true, status: response.status, message: 'CORS configurado correctamente' }
          } catch (error: any) {
            return { success: false, error: error.message, message: 'Error de CORS' }
          }
        }
      },
      {
        name: 'Test de puerto 443',
        description: 'Verificar si el puerto HTTPS está abierto',
        test: async () => {
          try {
            const response = await fetch('http://188.210.217.219:443/', {
              method: 'GET',
              mode: 'no-cors',
            })
            return { success: true, status: 'OK', message: 'Puerto 443 accesible' }
          } catch (error: any) {
            return { success: false, error: error.message, message: 'Puerto 443 bloqueado' }
          }
        }
      },
      {
        name: 'Test de DNS',
        description: 'Verificar resolución de DNS',
        test: async () => {
          try {
            const response = await fetch('http://188.210.217.219:443/web/session/authenticate', {
              method: 'HEAD',
            })
            return { success: true, status: response.status, message: 'DNS resuelto correctamente' }
          } catch (error: any) {
            return { success: false, error: error.message, message: 'Error de resolución DNS' }
          }
        }
      }
    ]

    const results = []
    for (const test of tests) {
      try {
        const result = await test.test()
        results.push({
          name: test.name,
          description: test.description,
          ...result
        })
      } catch (error: any) {
        results.push({
          name: test.name,
          description: test.description,
          success: false,
          error: error.message,
          message: 'Error inesperado'
        })
      }
    }

    setTestResults(results)
    setIsTesting(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Test de Conectividad
          </h1>
          <p className="text-slate-600">
            Diagnostica problemas de conexión con el servidor Odoo
          </p>
        </div>

        {/* Botón de test */}
        <div className="text-center">
          <Button
            onClick={testConnection}
            disabled={isTesting}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isTesting ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Probando conexión...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4" />
                Ejecutar Tests de Conectividad
              </div>
            )}
          </Button>
        </div>

        {/* Resultados */}
        {testResults.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900">Resultados de los Tests</h2>
            
            {testResults.map((result, index) => (
              <Card key={index} className={result.success ? 'border-green-200' : 'border-red-200'}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    )}
                    {result.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-2">{result.description}</p>
                  
                  {result.success ? (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        {result.message} - Estado: {result.status}
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Alert variant="destructive">
                      <AlertTriangle className="w-4 h-4" />
                      <AlertDescription>
                        {result.message} - Error: {result.error}
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Resumen */}
            <Card className="bg-slate-50">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="font-semibold text-slate-900 mb-2">Resumen</h3>
                  <div className="flex justify-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-green-700">
                        {testResults.filter(r => r.success).length} tests exitosos
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span className="text-red-700">
                        {testResults.filter(r => !r.success).length} tests fallidos
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Información adicional */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Información del Servidor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>URL:</strong> http://188.210.217.219:443</div>
            <div><strong>Endpoint:</strong> /web/session/authenticate</div>
            <div><strong>Base de datos:</strong> scorpora</div>
            <div><strong>Protocolo:</strong> HTTP (puerto 443)</div>
            <div><strong>Nota:</strong> El puerto 443 normalmente se usa para HTTPS, no HTTP</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
