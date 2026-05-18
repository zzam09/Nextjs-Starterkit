import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

export async function POST(request: NextRequest) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)

    const body = await request.json()
    const { recipient_email, recipient_name, subject, body: emailBody } = body

    if (!recipient_email || !subject || !emailBody) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const response = await resend.emails.send({
      from: 'GrandChase Mail <team@spacexhqvip.com>',
      to: recipient_email,
      subject,
      html: emailBody,
    })

    if (response.error) {
      return NextResponse.json(
        { error: response.error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true, id: response.data?.id })
  } catch (error) {
    console.error('Send email error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
