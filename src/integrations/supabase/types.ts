export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      casetta_events: {
        Row: {
          confirmed: boolean
          created_at: string
          created_by: string | null
          description: string
          ends_at: string | null
          id: string
          starts_at: string
          title: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          confirmed?: boolean
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          id?: string
          starts_at: string
          title: string
          visible?: boolean
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          id?: string
          starts_at?: string
          title?: string
          visible?: boolean
        }
        Relationships: []
      }
      casetta_export_tokens: {
        Row: {
          audience: string
          created_at: string
          expires_at: string
          report_date: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          created_at?: string
          expires_at: string
          report_date: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          audience?: string
          created_at?: string
          expires_at?: string
          report_date?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      casetta_inventory_config: {
        Row: {
          initialized_at: string | null
          low_stock_threshold: number
          opening_qty: number | null
          product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          initialized_at?: string | null
          low_stock_threshold?: number
          opening_qty?: number | null
          product_id: string
          updated_at?: string
        }
        Update: {
          initialized_at?: string | null
          low_stock_threshold?: number
          opening_qty?: number | null
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "casetta_inventory_config_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_inventory_movements: {
        Row: {
          created_at: string
          delta_qty: number
          external_ref: string
          id: string
          kind: string
          note: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delta_qty: number
          external_ref: string
          id?: string
          kind: string
          note: string
          product_id: string
        }
        Update: {
          created_at?: string
          delta_qty?: number
          external_ref?: string
          id?: string
          kind?: string
          note?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "casetta_inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_inventory_physical_counts: {
        Row: {
          counted_at: string
          counted_qty: number
          external_ref: string
          id: string
          product_id: string
          source_note: string
        }
        ComputedFields: never
        Insert: {
          counted_at?: string
          counted_qty: number
          external_ref: string
          id?: string
          product_id: string
          source_note: string
        }
        Update: {
          counted_at?: string
          counted_qty?: number
          external_ref?: string
          id?: string
          product_id?: string
          source_note?: string
        }
        Relationships: [
          {
            foreignKeyName: "casetta_inventory_physical_counts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_paper_sale_lines: {
        Row: {
          imported_at: string
          line_no: number
          payment_method: string
          product_id: string
          quantity: number
          sale_day: string
          shift: string
          source_note: string
          total_cents: number | null
          unit_price_cents: number
        }
        ComputedFields: never
        Insert: {
          imported_at?: string
          line_no: number
          payment_method: string
          product_id: string
          quantity: number
          sale_day: string
          shift: string
          source_note?: string
          total_cents?: never
          unit_price_cents: number
        }
        Update: {
          imported_at?: string
          line_no?: number
          payment_method?: string
          product_id?: string
          quantity?: number
          sale_day?: string
          shift?: string
          source_note?: string
          total_cents?: never
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "casetta_paper_sale_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_preuse_sales: {
        Row: {
          imported_at: string
          product_id: string
          quantity: number
          sale_day: string
          source_note: string
          stock_reconciliation: string
          total_cents: number | null
          unit_price_cents: number
        }
        ComputedFields: never
        Insert: {
          imported_at?: string
          product_id: string
          quantity: number
          sale_day: string
          source_note?: string
          stock_reconciliation?: string
          total_cents?: never
          unit_price_cents: number
        }
        Update: {
          imported_at?: string
          product_id?: string
          quantity?: number
          sale_day?: string
          source_note?: string
          stock_reconciliation?: string
          total_cents?: never
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "casetta_preuse_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_products: {
        Row: {
          active: boolean
          id: string
          label: string
          price_cents: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id: string
          label: string
          price_cents: number
          sort_order?: number
        }
        Update: {
          active?: boolean
          id?: string
          label?: string
          price_cents?: number
          sort_order?: number
        }
        Relationships: []
      }
      casetta_report_dispatch: {
        Row: {
          audience: string
          claim_id: string | null
          claimed_at: string | null
          message_id: string | null
          report_date: string
          sent_at: string | null
          state: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          claim_id?: string | null
          claimed_at?: string | null
          message_id?: string | null
          report_date: string
          sent_at?: string | null
          state?: string
        }
        Update: {
          audience?: string
          claim_id?: string | null
          claimed_at?: string | null
          message_id?: string | null
          report_date?: string
          sent_at?: string | null
          state?: string
        }
        Relationships: []
      }
      casetta_sale_items: {
        Row: {
          line_total_cents: number
          product_id: string
          product_label: string
          quantity: number
          sale_id: string
          unit_price_cents: number
        }
        ComputedFields: never
        Insert: {
          line_total_cents: number
          product_id: string
          product_label: string
          quantity: number
          sale_id: string
          unit_price_cents: number
        }
        Update: {
          line_total_cents?: number
          product_id?: string
          product_label?: string
          quantity?: number
          sale_id?: string
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "casetta_sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "casetta_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "casetta_sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "casetta_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      casetta_sales: {
        Row: {
          client_tag: string
          created_at: string
          customer_email: string | null
          extra_donation_cents: number
          first_name: string | null
          id: string
          last_name: string | null
          method: string
          mode: string
          receipt_claim: string | null
          receipt_message_id: string | null
          receipt_state: string
          request_id: string
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          client_tag: string
          created_at?: string
          customer_email?: string | null
          extra_donation_cents?: number
          first_name?: string | null
          id?: string
          last_name?: string | null
          method: string
          mode: string
          receipt_claim?: string | null
          receipt_message_id?: string | null
          receipt_state?: string
          request_id: string
          total_cents: number
        }
        Update: {
          client_tag?: string
          created_at?: string
          customer_email?: string | null
          extra_donation_cents?: number
          first_name?: string | null
          id?: string
          last_name?: string | null
          method?: string
          mode?: string
          receipt_claim?: string | null
          receipt_message_id?: string | null
          receipt_state?: string
          request_id?: string
          total_cents?: number
        }
        Relationships: []
      }
      casetta_settings: {
        Row: {
          activation_done: boolean
          customer_receipts_enabled: boolean
          live_from: string | null
          mode: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          activation_done?: boolean
          customer_receipts_enabled?: boolean
          live_from?: string | null
          mode?: string
          singleton?: boolean
        }
        Update: {
          activation_done?: boolean
          customer_receipts_enabled?: boolean
          live_from?: string | null
          mode?: string
          singleton?: boolean
        }
        Relationships: []
      }
      cash_requests: {
        Row: {
          amount_cents: number
          client_id: string
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          dedica: string | null
          expires_at: string
          firma: string | null
          id: string
          kind: string
          method: string | null
          ornament_id: string | null
          publish_consent: boolean
          status: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          client_id: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          dedica?: string | null
          expires_at: string
          firma?: string | null
          id?: string
          kind: string
          method?: string | null
          ornament_id?: string | null
          publish_consent?: boolean
          status?: string
          token_hash: string
        }
        Update: {
          amount_cents?: number
          client_id?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          dedica?: string | null
          expires_at?: string
          firma?: string | null
          id?: string
          kind?: string
          method?: string | null
          ornament_id?: string | null
          publish_consent?: boolean
          status?: string
          token_hash?: string
        }
        Relationships: []
      }
      demo_ornaments: {
        Row: {
          added_by: string | null
          amount_cents: number | null
          client_id: string
          created_at: string
          dedica: string | null
          firma: string | null
          id: string
          kind: string
          online_request_id: string | null
          payment_method: string | null
          publish_consent: boolean
          status: string
          thank_you: string | null
          thank_you_claimed_at: string | null
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          amount_cents?: number | null
          client_id: string
          created_at?: string
          dedica?: string | null
          firma?: string | null
          id?: string
          kind: string
          online_request_id?: string | null
          payment_method?: string | null
          publish_consent?: boolean
          status?: string
          thank_you?: string | null
          thank_you_claimed_at?: string | null
          x: number
          y: number
        }
        Update: {
          added_by?: string | null
          amount_cents?: number | null
          client_id?: string
          created_at?: string
          dedica?: string | null
          firma?: string | null
          id?: string
          kind?: string
          online_request_id?: string | null
          payment_method?: string | null
          publish_consent?: boolean
          status?: string
          thank_you?: string | null
          thank_you_claimed_at?: string | null
          x?: number
          y?: number
        }
        Relationships: []
      }
      kindness_doors: {
        Row: {
          day: number
          message: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          day: number
          message: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          day?: number
          message?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      live_donations: {
        Row: {
          access_hash: string
          amount_cents: number
          capture_claimed_at: string | null
          checkout_url: string | null
          created_at: string
          currency: string
          dedica: string | null
          donor_email_attempts: number
          donor_email_audit: NonNullable<Json>
          donor_email_claim: string | null
          donor_email_private: string | null
          donor_email_requested: boolean
          donor_email_state: string
          firma: string | null
          gift_email_attempts: number
          gift_email_audit: NonNullable<Json>
          gift_email_claim: string | null
          gift_email_data: Json | null
          gift_email_due_at: string | null
          gift_email_private: string | null
          gift_email_state: string
          id: string
          kind: string
          paid_at: string | null
          provider: string
          provider_id: string | null
          provider_payment_id: string | null
          publish_consent: boolean
          recovery_after: string
          recovery_attempts: number
          recovery_lease_until: string | null
          recovery_note: string | null
          settlement_state: string
          status: string
        }
        ComputedFields: never
        Insert: {
          access_hash: string
          amount_cents: number
          capture_claimed_at?: string | null
          checkout_url?: string | null
          created_at?: string
          currency?: string
          dedica?: string | null
          donor_email_attempts?: number
          donor_email_audit?: NonNullable<Json>
          donor_email_claim?: string | null
          donor_email_private?: string | null
          donor_email_requested?: boolean
          donor_email_state?: string
          firma?: string | null
          gift_email_attempts?: number
          gift_email_audit?: NonNullable<Json>
          gift_email_claim?: string | null
          gift_email_data?: Json | null
          gift_email_due_at?: string | null
          gift_email_private?: string | null
          gift_email_state?: string
          id?: string
          kind: string
          paid_at?: string | null
          provider: string
          provider_id?: string | null
          provider_payment_id?: string | null
          publish_consent?: boolean
          recovery_after?: string
          recovery_attempts?: number
          recovery_lease_until?: string | null
          recovery_note?: string | null
          settlement_state?: string
          status?: string
        }
        Update: {
          access_hash?: string
          amount_cents?: number
          capture_claimed_at?: string | null
          checkout_url?: string | null
          created_at?: string
          currency?: string
          dedica?: string | null
          donor_email_attempts?: number
          donor_email_audit?: NonNullable<Json>
          donor_email_claim?: string | null
          donor_email_private?: string | null
          donor_email_requested?: boolean
          donor_email_state?: string
          firma?: string | null
          gift_email_attempts?: number
          gift_email_audit?: NonNullable<Json>
          gift_email_claim?: string | null
          gift_email_data?: Json | null
          gift_email_due_at?: string | null
          gift_email_private?: string | null
          gift_email_state?: string
          id?: string
          kind?: string
          paid_at?: string | null
          provider?: string
          provider_id?: string | null
          provider_payment_id?: string | null
          publish_consent?: boolean
          recovery_after?: string
          recovery_attempts?: number
          recovery_lease_until?: string | null
          recovery_note?: string | null
          settlement_state?: string
          status?: string
        }
        Relationships: []
      }
      live_ornaments: {
        Row: {
          created_at: string
          dedica: string | null
          donation_id: string
          firma: string | null
          id: string
          kind: string
          publish_consent: boolean
          status: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedica?: string | null
          donation_id: string
          firma?: string | null
          id?: string
          kind: string
          publish_consent?: boolean
          status?: string
          x?: number
          y?: number
        }
        Update: {
          created_at?: string
          dedica?: string | null
          donation_id?: string
          firma?: string | null
          id?: string
          kind?: string
          publish_consent?: boolean
          status?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "live_ornaments_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: true
            referencedRelation: "live_donations"
            referencedColumns: ["id"]
          },
        ]
      }
      natale_payment_qa_2026: {
        Row: {
          actor: string
          created_at: string
          donation_id: string
          expires_at: string
          provider: string
          webhook_verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          donation_id: string
          expires_at?: string
          provider: string
          webhook_verified_at?: string | null
        }
        Update: {
          actor?: string
          created_at?: string
          donation_id?: string
          expires_at?: string
          provider?: string
          webhook_verified_at?: string | null
        }
        Relationships: []
      }
      online_gift_mails: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          kind: string
          message_id: string | null
          ornament_id: string
          purpose: string
          recipient_hash: string
          state: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          kind: string
          message_id?: string | null
          ornament_id: string
          purpose: string
          recipient_hash: string
          state?: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          kind?: string
          message_id?: string | null
          ornament_id?: string
          purpose?: string
          recipient_hash?: string
          state?: string
        }
        Relationships: []
      }
      santa_admin_allowlist: {
        Row: {
          created_at: string
          email: string
          enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enabled?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          enabled?: boolean
        }
        Relationships: []
      }
      santa_admin_audit: {
        Row: {
          action: string
          actor_email: string
          booking_id: string | null
          changed: NonNullable<Json>
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email: string
          booking_id?: string | null
          changed?: NonNullable<Json>
          created_at?: string
          id?: never
        }
        Update: {
          action?: string
          actor_email?: string
          booking_id?: string | null
          changed?: NonNullable<Json>
          created_at?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "santa_admin_audit_actor_email_fkey"
            columns: ["actor_email"]
            isOneToOne: false
            referencedRelation: "santa_admin_allowlist"
            referencedColumns: ["email"]
          },
          {
            foreignKeyName: "santa_admin_audit_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "santa_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      santa_admin_login_attempts: {
        Row: {
          attempted_at: string
          client_key: string
          id: number
          successful: boolean
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          client_key: string
          id?: never
          successful?: boolean
        }
        Update: {
          attempted_at?: string
          client_key?: string
          id?: never
          successful?: boolean
        }
        Relationships: []
      }
      santa_admin_sessions: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          token_hash: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "santa_admin_sessions_email_fkey"
            columns: ["email"]
            isOneToOne: false
            referencedRelation: "santa_admin_allowlist"
            referencedColumns: ["email"]
          },
        ]
      }
      santa_admin_settings: {
        Row: {
          board_version: number
          event_day: string
          min_offerta_cents: number
          mode: string
          online_checkout_enabled: boolean
          password_verifier: string | null
          planning_confirmed_at: string | null
          requests_open: boolean
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          board_version?: number
          event_day?: string
          min_offerta_cents?: number
          mode?: string
          online_checkout_enabled?: boolean
          password_verifier?: string | null
          planning_confirmed_at?: string | null
          requests_open?: boolean
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          board_version?: number
          event_day?: string
          min_offerta_cents?: number
          mode?: string
          online_checkout_enabled?: boolean
          password_verifier?: string | null
          planning_confirmed_at?: string | null
          requests_open?: boolean
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      santa_bookings: {
        Row: {
          bambini: string[]
          bambini_dettagli: Json | null
          client_key: string | null
          cognome: string
          conferma_mail_stato: string
          confirmed_time: string | null
          created_at: string
          dettagli_accesso: string | null
          email: string
          event_day: string
          geocode_status: string
          id: string
          indirizzo: string
          latitude: number | null
          localita: string
          longitude: number | null
          mode: string
          nome: string
          note: string
          paid_at: string | null
          payment_method: string | null
          payment_reference: string | null
          payment_state: string
          piano: string | null
          privacy_accepted_at: string | null
          quota_incassata_cents: number
          quota_offerta_cents: number
          request_id: string | null
          richiesta_mail_stato: string
          slot_assegnato: string | null
          slot_preferito: string
          squadra: string | null
          status: string
          team_position: number | null
          telefono: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bambini: string[]
          bambini_dettagli?: Json | null
          client_key?: string | null
          cognome: string
          conferma_mail_stato?: string
          confirmed_time?: string | null
          created_at?: string
          dettagli_accesso?: string | null
          email: string
          event_day?: string
          geocode_status?: string
          id?: string
          indirizzo: string
          latitude?: number | null
          localita: string
          longitude?: number | null
          mode?: string
          nome: string
          note?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_state?: string
          piano?: string | null
          privacy_accepted_at?: string | null
          quota_incassata_cents?: number
          quota_offerta_cents: number
          request_id?: string | null
          richiesta_mail_stato?: string
          slot_assegnato?: string | null
          slot_preferito?: string
          squadra?: string | null
          status?: string
          team_position?: number | null
          telefono: string
          updated_at?: string
        }
        Update: {
          bambini?: string[]
          bambini_dettagli?: Json | null
          client_key?: string | null
          cognome?: string
          conferma_mail_stato?: string
          confirmed_time?: string | null
          created_at?: string
          dettagli_accesso?: string | null
          email?: string
          event_day?: string
          geocode_status?: string
          id?: string
          indirizzo?: string
          latitude?: number | null
          localita?: string
          longitude?: number | null
          mode?: string
          nome?: string
          note?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_state?: string
          piano?: string | null
          privacy_accepted_at?: string | null
          quota_incassata_cents?: number
          quota_offerta_cents?: number
          request_id?: string | null
          richiesta_mail_stato?: string
          slot_assegnato?: string | null
          slot_preferito?: string
          squadra?: string | null
          status?: string
          team_position?: number | null
          telefono?: string
          updated_at?: string
        }
        Relationships: []
      }
      santa_demo_mail_recipients: {
        Row: {
          created_at: string
          email: string
          enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enabled?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          enabled?: boolean
        }
        Relationships: []
      }
      santa_geocode_cache: {
        Row: {
          address_key: string
          latitude: number | null
          longitude: number | null
          result: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_key: string
          latitude?: number | null
          longitude?: number | null
          result: string
          updated_at?: string
        }
        Update: {
          address_key?: string
          latitude?: number | null
          longitude?: number | null
          result?: string
          updated_at?: string
        }
        Relationships: []
      }
      santa_geocode_throttle: {
        Row: {
          last_attempt: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          last_attempt?: string
          singleton?: boolean
        }
        Update: {
          last_attempt?: string
          singleton?: boolean
        }
        Relationships: []
      }
      santa_mail_outbox: {
        Row: {
          booking_id: string
          claimed_at: string | null
          created_at: string
          id: string
          kind: string
          message_id: string | null
          mode: string
          state: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          claimed_at?: string | null
          created_at?: string
          id?: string
          kind: string
          message_id?: string | null
          mode: string
          state?: string
        }
        Update: {
          booking_id?: string
          claimed_at?: string | null
          created_at?: string
          id?: string
          kind?: string
          message_id?: string | null
          mode?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "santa_mail_outbox_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "santa_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      santa_payment_attempts: {
        Row: {
          amount_cents: number
          booking_id: string
          capture_claimed_at: string | null
          checkout_url: string | null
          created_at: string
          id: string
          provider: string
          provider_id: string | null
          provider_payment_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          booking_id: string
          capture_claimed_at?: string | null
          checkout_url?: string | null
          created_at?: string
          id?: string
          provider: string
          provider_id?: string | null
          provider_payment_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          booking_id?: string
          capture_claimed_at?: string | null
          checkout_url?: string | null
          created_at?: string
          id?: string
          provider?: string
          provider_id?: string | null
          provider_payment_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "santa_payment_attempts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "santa_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      santa_payment_links: {
        Row: {
          booking_id: string
          created_at: string
          token: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          token?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "santa_payment_links_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "santa_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_qa_attempts: {
        Row: {
          actor_id: string
          created_at: string
          finished_at: string | null
          id: string
          kind: string
          provider_message_id: string | null
          provider_status: number | null
          request_id: string
          state: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          finished_at?: string | null
          id?: string
          kind: string
          provider_message_id?: string | null
          provider_status?: number | null
          request_id: string
          state?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          finished_at?: string | null
          id?: string
          kind?: string
          provider_message_id?: string | null
          provider_status?: number | null
          request_id?: string
          state?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      volunteer_audit: {
        Row: {
          action: string
          created_at: string
          display_name: string
          id: number
          ornament_id: string | null
          result: string | null
          session_id: string | null
          wish_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          display_name: string
          id?: number
          ornament_id?: string | null
          result?: string | null
          session_id?: string | null
          wish_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          display_name?: string
          id?: number
          ornament_id?: string | null
          result?: string | null
          session_id?: string | null
          wish_id?: string | null
        }
        Relationships: []
      }
      volunteer_login_attempts: {
        Row: {
          client_key: string
          created_at: string
          id: number
          ok: boolean
        }
        ComputedFields: never
        Insert: {
          client_key: string
          created_at?: string
          id?: number
          ok: boolean
        }
        Update: {
          client_key?: string
          created_at?: string
          id?: number
          ok?: boolean
        }
        Relationships: []
      }
      volunteer_password_cache: {
        Row: {
          created_at: string
          source: string
          verifier: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          source: string
          verifier: string
        }
        Update: {
          created_at?: string
          source?: string
          verifier?: string
        }
        Relationships: []
      }
      volunteer_sessions: {
        Row: {
          created_at: string
          display_name: string
          expires_at: string
          id: string
          last_seen_at: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          expires_at: string
          id?: string
          last_seen_at?: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          display_name?: string
          expires_at?: string
          id?: string
          last_seen_at?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      wish_tokens: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          token_hash: string
          used_at: string | null
          wish_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          token_hash: string
          used_at?: string | null
          wish_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          token_hash?: string
          used_at?: string | null
          wish_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wish_tokens_wish_id_fkey"
            columns: ["wish_id"]
            isOneToOne: false
            referencedRelation: "wishes"
            referencedColumns: ["id"]
          },
        ]
      }
      wishes: {
        Row: {
          auto_flags: string[]
          body: string
          created_at: string
          id: string
          moderated_at: string | null
          moderated_by: string | null
          nickname: string | null
          publish_consent: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          auto_flags?: string[]
          body: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          nickname?: string | null
          publish_consent: boolean
          status?: string
        }
        Update: {
          auto_flags?: string[]
          body?: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          nickname?: string | null
          publish_consent?: boolean
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      campaign_demo_dispatch: {
        Args: { _actor?: string; _args: Json; _name: string }
        Returns: Json
      }
      campaign_volunteer_dispatch: {
        Args: { _args: Json; _name: string; _token_hash: string }
        Returns: Json
      }
      casetta_activate_scheduled_live: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      casetta_catalog: { Args: Record<PropertyKey, never>; Returns: Json }
      casetta_claim_receipts: { Args: { _limit?: number }; Returns: Json }
      casetta_claim_report: {
        Args: { _audience: string; _day: string }
        Returns: string
      }
      casetta_close_time: { Args: { _day: string }; Returns: string }
      casetta_create_export: {
        Args: { _audience: string; _day: string; _token_hash: string }
        Returns: boolean
      }
      casetta_daily_report: { Args: { _day: string }; Returns: Json }
      casetta_daily_report_base: { Args: { _day: string }; Returns: Json }
      casetta_export_sales: { Args: { _token_hash: string }; Returns: Json }
      casetta_export_sales_base: {
        Args: { _token_hash: string }
        Returns: Json
      }
      casetta_finish_receipt: {
        Args: {
          _claim: string
          _id: string
          _message_id?: string
          _state: string
        }
        Returns: boolean
      }
      casetta_finish_report: {
        Args: {
          _audience: string
          _claim: string
          _day: string
          _message_id?: string
          _state: string
        }
        Returns: boolean
      }
      casetta_inventory_snapshot: { Args: { _day: string }; Returns: Json }
      casetta_inventory_snapshot_base: { Args: { _day: string }; Returns: Json }
      casetta_inventory_snapshot_before_counts: {
        Args: { _day: string }
        Returns: Json
      }
      casetta_president_snapshot: { Args: { _end: string }; Returns: Json }
      casetta_record_sale:
        | {
            Args: {
              _client_tag: string
              _email: string
              _items: Json
              _method: string
              _request_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              _client_tag: string
              _email: string
              _first_name: string
              _items: Json
              _last_name: string
              _method: string
              _request_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              _client_tag: string
              _email: string
              _extra_donation_cents: number
              _first_name: string
              _items: Json
              _last_name: string
              _method: string
              _request_id: string
            }
            Returns: Json
          }
      cash_code_hash: { Args: { _code: string }; Returns: string }
      cash_request_lookup: {
        Args: { _code: string }
        Returns: {
          amount_cents: number
          confirmed_at: string
          dedica: string
          expires_at: string
          firma: string
          kind: string
          method: string
          publish_consent: boolean
          status: string
        }[]
      }
      cash_request_result: {
        Args: { _code: string }
        Returns: {
          amount_cents: number
          kind: string
          ornament_id: string
          status: string
        }[]
      }
      cash_request_status: { Args: { _code: string }; Returns: string }
      claim_donation_email: {
        Args: { _id: string; _kind: string; _retry?: boolean }
        Returns: string
      }
      claim_live_capture: {
        Args: { _id: string; _provider_id: string }
        Returns: boolean
      }
      claim_live_recovery: {
        Args: Record<PropertyKey, never>
        Returns: {
          access_hash: string
          amount_cents: number
          capture_claimed_at: string | null
          checkout_url: string | null
          created_at: string
          currency: string
          dedica: string | null
          donor_email_attempts: number
          donor_email_audit: NonNullable<Json>
          donor_email_claim: string | null
          donor_email_private: string | null
          donor_email_requested: boolean
          donor_email_state: string
          firma: string | null
          gift_email_attempts: number
          gift_email_audit: NonNullable<Json>
          gift_email_claim: string | null
          gift_email_data: Json | null
          gift_email_due_at: string | null
          gift_email_private: string | null
          gift_email_state: string
          id: string
          kind: string
          paid_at: string | null
          provider: string
          provider_id: string | null
          provider_payment_id: string | null
          publish_consent: boolean
          recovery_after: string
          recovery_attempts: number
          recovery_lease_until: string | null
          recovery_note: string | null
          settlement_state: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "live_donations"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_online_gift_mail: {
        Args: { _kind: string; _ornament: string; _recipient_hash: string }
        Returns: {
          id: string
          reason: string
        }[]
      }
      claim_online_gift_thanks: {
        Args: { _ornament: string }
        Returns: boolean
      }
      claim_staff_gmail_qa: {
        Args: { p_actor: string; p_kind: string; p_request: string }
        Returns: string
      }
      confirm_cash_request: {
        Args: { _code: string; _method: string }
        Returns: {
          ornament_id: string
          ornament_status: string
          result: string
        }[]
      }
      confirm_live_donation: {
        Args: {
          _amount_cents: number
          _currency: string
          _id: string
          _payment_id: string
          _provider: string
          _provider_id: string
        }
        Returns: string
      }
      create_cash_request: {
        Args: {
          _amount_cents: number
          _client: string
          _consent: boolean
          _dedica: string
          _firma: string
          _kind: string
        }
        Returns: {
          amount_cents: number
          code: string
          expires_at: string
        }[]
      }
      create_wish_token: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          expires_at: string
        }[]
      }
      finish_donation_email: {
        Args: { _claim: string; _id: string; _kind: string; _state: string }
        Returns: boolean
      }
      finish_staff_gmail_qa: {
        Args: {
          p_id: string
          p_message?: string
          p_state: string
          p_status?: number
        }
        Returns: undefined
      }
      hang_online_gift:
        | {
            Args: {
              _amount: number
              _client: string
              _kind: string
              _request: string
            }
            Returns: {
              id: string
              status: string
            }[]
          }
        | {
            Args: {
              _amount: number
              _client: string
              _consent: boolean
              _dedica: string
              _firma: string
              _kind: string
              _request: string
            }
            Returns: {
              id: string
              status: string
            }[]
          }
      hang_ornament: {
        Args: {
          _amount_cents: number
          _client: string
          _consent: boolean
          _dedica: string
          _firma: string
          _kind: string
        }
        Returns: {
          id: string
          status: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_moderator: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_volunteer: { Args: Record<PropertyKey, never>; Returns: boolean }
      kindness_calendar: {
        Args: Record<PropertyKey, never>
        Returns: {
          day: number
          message: string
          server_now: string
          title: string
        }[]
      }
      kindness_unlocked_day: { Args: { _at: string }; Returns: number }
      live_public_tree: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          dedica: string
          firma: string
          id: string
          kind: string
          x: number
          y: number
        }[]
      }
      moderate_wish: { Args: { _id: string; _status: string }; Returns: string }
      my_ornaments: {
        Args: { _client: string }
        Returns: {
          dedica: string
          id: string
          kind: string
          publish_consent: boolean
          status: string
        }[]
      }
      ornament_text_status: { Args: { d: string; f: string }; Returns: string }
      public_tree: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          dedica: string
          firma: string
          id: string
          kind: string
          x: number
          y: number
        }[]
      }
      public_wishes: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_at: string
          body: string
          id: string
          nickname: string
        }[]
      }
      santa_activate_live: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      santa_board_save: {
        Args: { _actor: string; _assignments: Json; _expected: number }
        Returns: number
      }
      santa_cancel_booking: {
        Args: { _actor: string; _id: string }
        Returns: undefined
      }
      santa_change_offerta: {
        Args: { _amount_cents: number; _token: string }
        Returns: number
      }
      santa_claim_capture: { Args: { _attempt: string }; Returns: boolean }
      santa_confirm_planning: {
        Args: { _actor: string; _expected: number }
        Returns: {
          booking_id: string
        }[]
      }
      santa_geocode_claim: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      santa_prepare_checkout: {
        Args: {
          _expected_amount_cents: number
          _provider: string
          _token: string
        }
        Returns: {
          amount_cents: number
          attempt_id: string
          checkout_url: string
        }[]
      }
      santa_record_bank_transfer:
        | {
            Args: { _actor: string; _id: string; _reference: string }
            Returns: undefined
          }
        | {
            Args: {
              _actor: string
              _amount_cents: number
              _id: string
              _reference: string
            }
            Returns: undefined
          }
      santa_settle_online_payment: {
        Args: {
          _amount_cents: number
          _attempt: string
          _currency: string
          _payment_id: string
          _provider_id: string
        }
        Returns: boolean
      }
      submit_wish: {
        Args: {
          _body: string
          _code: string
          _consent: boolean
          _nickname: string
        }
        Returns: {
          result: string
          wish_status: string
        }[]
      }
      verify_natal_cron_token: { Args: { p_token: string }; Returns: boolean }
      volunteer_add_ornament: {
        Args: {
          _amount_cents: number
          _consent: boolean
          _dedica: string
          _firma: string
          _kind: string
          _method: string
        }
        Returns: {
          id: string
          status: string
        }[]
      }
      volunteer_demo_review: {
        Args: {
          _action: string
          _decision?: string
          _id?: string
          _token_hash: string
          _type?: string
        }
        Returns: Json
      }
      volunteer_login_allowed: {
        Args: { _client_key: string }
        Returns: boolean
      }
      volunteer_login_record: {
        Args: { _client_key: string; _ok: boolean }
        Returns: undefined
      }
      volunteer_session_close: {
        Args: { _token_hash: string }
        Returns: undefined
      }
      volunteer_session_get: {
        Args: { _token_hash: string }
        Returns: {
          display_name: string
          expires_at: string
          session_id: string
        }[]
      }
      volunteer_session_open: {
        Args: { _display_name: string; _hours: number; _token_hash: string }
        Returns: {
          display_name: string
          expires_at: string
          session_id: string
        }[]
      }
      wish_flags: { Args: { _body: string; _nick: string }; Returns: string[] }
      wish_lookup: {
        Args: { _code: string }
        Returns: {
          body: string
          expires_at: string
          nickname: string
          state: string
          wish_status: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "volunteer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "volunteer"],
    },
  },
} as const
