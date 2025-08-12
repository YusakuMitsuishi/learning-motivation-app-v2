import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function AuthCodeError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">認証エラー</CardTitle>
            <CardDescription className="text-red-700">
              ログイン処理中にエラーが発生しました
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-red-700 text-sm">
                認証コードの処理中にエラーが発生しました。
                お手数ですが、再度ログインをお試しください。
              </p>
              
              <div className="flex flex-col space-y-2">
                <Button asChild>
                  <Link href="/login">
                    ログイン画面に戻る
                  </Link>
                </Button>
                
                <Button variant="outline" asChild>
                  <Link href="/">
                    トップページに戻る
                  </Link>
                </Button>
              </div>
              
              <div className="text-xs text-red-600">
                <p>エラーが続く場合は以下をご確認ください：</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>ブラウザのCookieが有効になっているか</li>
                  <li>JavaScriptが有効になっているか</li>
                  <li>プライベートモードを使用していないか</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}