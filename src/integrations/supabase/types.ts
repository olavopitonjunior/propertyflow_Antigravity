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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      compradores: {
        Row: {
          cep: string | null
          cep_empresa: string | null
          cidade: string | null
          cidade_empresa: string | null
          cnpj: string | null
          complemento: string | null
          complemento_empresa: string | null
          conjuge_dados: Json | null
          contrato_id: string
          cpf: string | null
          created_at: string
          data_nascimento: string | null
          email: string | null
          estado_civil: string | null
          id: string
          logradouro: string | null
          logradouro_empresa: string | null
          nacionalidade: string | null
          nome: string | null
          numero: string | null
          numero_empresa: string | null
          procurador_dados: Json | null
          profissao: string | null
          razao_social: string | null
          representante_dados: Json | null
          rg: string | null
          telefone: string | null
          tem_procurador: boolean | null
          tipo_pessoa: string
          uf: string | null
          uf_empresa: string | null
        }
        Insert: {
          cep?: string | null
          cep_empresa?: string | null
          cidade?: string | null
          cidade_empresa?: string | null
          cnpj?: string | null
          complemento?: string | null
          complemento_empresa?: string | null
          conjuge_dados?: Json | null
          contrato_id: string
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          estado_civil?: string | null
          id?: string
          logradouro?: string | null
          logradouro_empresa?: string | null
          nacionalidade?: string | null
          nome?: string | null
          numero?: string | null
          numero_empresa?: string | null
          procurador_dados?: Json | null
          profissao?: string | null
          razao_social?: string | null
          representante_dados?: Json | null
          rg?: string | null
          telefone?: string | null
          tem_procurador?: boolean | null
          tipo_pessoa: string
          uf?: string | null
          uf_empresa?: string | null
        }
        Update: {
          cep?: string | null
          cep_empresa?: string | null
          cidade?: string | null
          cidade_empresa?: string | null
          cnpj?: string | null
          complemento?: string | null
          complemento_empresa?: string | null
          conjuge_dados?: Json | null
          contrato_id?: string
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          estado_civil?: string | null
          id?: string
          logradouro?: string | null
          logradouro_empresa?: string | null
          nacionalidade?: string | null
          nome?: string | null
          numero?: string | null
          numero_empresa?: string | null
          procurador_dados?: Json | null
          profissao?: string | null
          razao_social?: string | null
          representante_dados?: Json | null
          rg?: string | null
          telefone?: string | null
          tem_procurador?: boolean | null
          tipo_pessoa?: string
          uf?: string | null
          uf_empresa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compradores_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos: {
        Row: {
          atualizacao_monetaria: string | null
          base_calculo_multa_rescisoria: string | null
          codigo_proposta: string | null
          contrato_locacao: string | null
          corretor_id: string | null
          created_at: string
          data_preferencia: string | null
          entrega_posse: string | null
          id: string
          incluso_no_preco: string | null
          juros_mensais_atraso: number | null
          multa_cominatoria_diaria: number | null
          multa_penal_compensatoria: number | null
          multa_penal_moratoria: number | null
          observacoes: string | null
          ocupacao_atual: string | null
          outro_momento_entrega: string | null
          prazo_atraso_rescisao: number | null
          prazo_multa_rescisoria: number | null
          quantidade_vagas: number | null
          situacao_condominio: string | null
          status: string
          tipo_foro: string | null
          tipo_vaga: string | null
          updated_at: string
          webhook_enviado_em: string | null
          webhook_url: string | null
        }
        Insert: {
          atualizacao_monetaria?: string | null
          base_calculo_multa_rescisoria?: string | null
          codigo_proposta?: string | null
          contrato_locacao?: string | null
          corretor_id?: string | null
          created_at?: string
          data_preferencia?: string | null
          entrega_posse?: string | null
          id?: string
          incluso_no_preco?: string | null
          juros_mensais_atraso?: number | null
          multa_cominatoria_diaria?: number | null
          multa_penal_compensatoria?: number | null
          multa_penal_moratoria?: number | null
          observacoes?: string | null
          ocupacao_atual?: string | null
          outro_momento_entrega?: string | null
          prazo_atraso_rescisao?: number | null
          prazo_multa_rescisoria?: number | null
          quantidade_vagas?: number | null
          situacao_condominio?: string | null
          status?: string
          tipo_foro?: string | null
          tipo_vaga?: string | null
          updated_at?: string
          webhook_enviado_em?: string | null
          webhook_url?: string | null
        }
        Update: {
          atualizacao_monetaria?: string | null
          base_calculo_multa_rescisoria?: string | null
          codigo_proposta?: string | null
          contrato_locacao?: string | null
          corretor_id?: string | null
          created_at?: string
          data_preferencia?: string | null
          entrega_posse?: string | null
          id?: string
          incluso_no_preco?: string | null
          juros_mensais_atraso?: number | null
          multa_cominatoria_diaria?: number | null
          multa_penal_compensatoria?: number | null
          multa_penal_moratoria?: number | null
          observacoes?: string | null
          ocupacao_atual?: string | null
          outro_momento_entrega?: string | null
          prazo_atraso_rescisao?: number | null
          prazo_multa_rescisoria?: number | null
          quantidade_vagas?: number | null
          situacao_condominio?: string | null
          status?: string
          tipo_foro?: string | null
          tipo_vaga?: string | null
          updated_at?: string
          webhook_enviado_em?: string | null
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "corretores"
            referencedColumns: ["id"]
          },
        ]
      }
      corretores: {
        Row: {
          agencia: string | null
          banco: string | null
          conta: string | null
          cpf: string | null
          created_at: string
          creci: string | null
          email: string
          id: string
          nome: string
          pix: string | null
          telefone: string | null
          tipo_conta: string | null
          updated_at: string
        }
        Insert: {
          agencia?: string | null
          banco?: string | null
          conta?: string | null
          cpf?: string | null
          created_at?: string
          creci?: string | null
          email: string
          id?: string
          nome: string
          pix?: string | null
          telefone?: string | null
          tipo_conta?: string | null
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          banco?: string | null
          conta?: string | null
          cpf?: string | null
          created_at?: string
          creci?: string | null
          email?: string
          id?: string
          nome?: string
          pix?: string | null
          telefone?: string | null
          tipo_conta?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      documentos: {
        Row: {
          categoria: string
          contrato_id: string | null
          created_at: string
          entity_local_id: string | null
          formulario_id: string | null
          id: string
          imovel_id: string | null
          mime_type: string | null
          nome_arquivo: string
          pessoa_id: string | null
          storage_path: string
          tamanho_bytes: number | null
          tipo_documento: string
          updated_at: string
          url_publica: string | null
        }
        Insert: {
          categoria: string
          contrato_id?: string | null
          created_at?: string
          entity_local_id?: string | null
          formulario_id?: string | null
          id?: string
          imovel_id?: string | null
          mime_type?: string | null
          nome_arquivo: string
          pessoa_id?: string | null
          storage_path: string
          tamanho_bytes?: number | null
          tipo_documento: string
          updated_at?: string
          url_publica?: string | null
        }
        Update: {
          categoria?: string
          contrato_id?: string | null
          created_at?: string
          entity_local_id?: string | null
          formulario_id?: string | null
          id?: string
          imovel_id?: string | null
          mime_type?: string | null
          nome_arquivo?: string
          pessoa_id?: string | null
          storage_path?: string
          tamanho_bytes?: number | null
          tipo_documento?: string
          updated_at?: string
          url_publica?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_formulario_id_fkey"
            columns: ["formulario_id"]
            isOneToOne: false
            referencedRelation: "formularios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_imovel_id_fkey"
            columns: ["imovel_id"]
            isOneToOne: false
            referencedRelation: "imoveis"
            referencedColumns: ["id"]
          },
        ]
      }
      formularios: {
        Row: {
          codigo_proposta: string | null
          contrato_id: string | null
          corretor_id: string | null
          created_at: string | null
          created_by_user_id: string | null
          dados_completos: Json | null
          documentos: Json | null
          id: string
          session_id: string
          status: string | null
          updated_at: string | null
          usuario_email: string
          usuario_nome: string
          usuario_telefone: string
        }
        Insert: {
          codigo_proposta?: string | null
          contrato_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          dados_completos?: Json | null
          documentos?: Json | null
          id?: string
          session_id: string
          status?: string | null
          updated_at?: string | null
          usuario_email: string
          usuario_nome: string
          usuario_telefone: string
        }
        Update: {
          codigo_proposta?: string | null
          contrato_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          dados_completos?: Json | null
          documentos?: Json | null
          id?: string
          session_id?: string
          status?: string | null
          updated_at?: string | null
          usuario_email?: string
          usuario_nome?: string
          usuario_telefone?: string
        }
        Relationships: [
          {
            foreignKeyName: "formularios_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "formularios_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "corretores"
            referencedColumns: ["id"]
          },
        ]
      }
      imoveis: {
        Row: {
          bairro: string | null
          cartorio: string | null
          cep: string
          cidade: string | null
          complemento: string | null
          contrato_id: string
          contribuinte: string | null
          created_at: string
          debitos_consumo: Json | null
          debitos_imovel: Json | null
          descricao: string
          endereco: string
          estado: string | null
          id: string
          matricula: string
          numero: string | null
          outro_status_descricao: string | null
          outros_debitos: string | null
          saldo_devedor: number | null
          status_propriedade: string | null
          vaga_registro_separado: Json | null
        }
        Insert: {
          bairro?: string | null
          cartorio?: string | null
          cep: string
          cidade?: string | null
          complemento?: string | null
          contrato_id: string
          contribuinte?: string | null
          created_at?: string
          debitos_consumo?: Json | null
          debitos_imovel?: Json | null
          descricao: string
          endereco: string
          estado?: string | null
          id?: string
          matricula: string
          numero?: string | null
          outro_status_descricao?: string | null
          outros_debitos?: string | null
          saldo_devedor?: number | null
          status_propriedade?: string | null
          vaga_registro_separado?: Json | null
        }
        Update: {
          bairro?: string | null
          cartorio?: string | null
          cep?: string
          cidade?: string | null
          complemento?: string | null
          contrato_id?: string
          contribuinte?: string | null
          created_at?: string
          debitos_consumo?: Json | null
          debitos_imovel?: Json | null
          descricao?: string
          endereco?: string
          estado?: string | null
          id?: string
          matricula?: string
          numero?: string | null
          outro_status_descricao?: string | null
          outros_debitos?: string | null
          saldo_devedor?: number | null
          status_propriedade?: string | null
          vaga_registro_separado?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "imoveis_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          alienacao_fiduciaria: number | null
          cessao_consorcio_descricao: string | null
          cessao_cota_consorcio: number | null
          comissao_percentual: number | null
          contrato_id: string
          created_at: string
          fgts: number | null
          forma_pagamento: string
          id: string
          outras_formas: number | null
          outras_formas_descricao: string | null
          outro_quando_paga: string | null
          outro_quem_paga: string | null
          parcelas: Json | null
          quando_paga_comissao: string | null
          quem_paga_comissao: string | null
          recursos_proprios_escritura: number | null
          sinal_arras: number | null
          valor_total: number
          valor_total_comissao: number
        }
        Insert: {
          alienacao_fiduciaria?: number | null
          cessao_consorcio_descricao?: string | null
          cessao_cota_consorcio?: number | null
          comissao_percentual?: number | null
          contrato_id: string
          created_at?: string
          fgts?: number | null
          forma_pagamento: string
          id?: string
          outras_formas?: number | null
          outras_formas_descricao?: string | null
          outro_quando_paga?: string | null
          outro_quem_paga?: string | null
          parcelas?: Json | null
          quando_paga_comissao?: string | null
          quem_paga_comissao?: string | null
          recursos_proprios_escritura?: number | null
          sinal_arras?: number | null
          valor_total: number
          valor_total_comissao: number
        }
        Update: {
          alienacao_fiduciaria?: number | null
          cessao_consorcio_descricao?: string | null
          cessao_cota_consorcio?: number | null
          comissao_percentual?: number | null
          contrato_id?: string
          created_at?: string
          fgts?: number | null
          forma_pagamento?: string
          id?: string
          outras_formas?: number | null
          outras_formas_descricao?: string | null
          outro_quando_paga?: string | null
          outro_quem_paga?: string | null
          parcelas?: Json | null
          quando_paga_comissao?: string | null
          quem_paga_comissao?: string | null
          recursos_proprios_escritura?: number | null
          sinal_arras?: number | null
          valor_total?: number
          valor_total_comissao?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      system_config: {
        Row: {
          campos_obrigatorios: Json | null
          clausulas_padrao: Json | null
          created_at: string
          emails_notificacao: string[] | null
          id: string
          updated_at: string
          webhook_url: string | null
        }
        Insert: {
          campos_obrigatorios?: Json | null
          clausulas_padrao?: Json | null
          created_at?: string
          emails_notificacao?: string[] | null
          id?: string
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          campos_obrigatorios?: Json | null
          clausulas_padrao?: Json | null
          created_at?: string
          emails_notificacao?: string[] | null
          id?: string
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendedores: {
        Row: {
          cep: string | null
          cep_empresa: string | null
          cidade: string | null
          cidade_empresa: string | null
          cnpj: string | null
          complemento: string | null
          complemento_empresa: string | null
          conjuge_dados: Json | null
          contrato_id: string
          cpf: string | null
          created_at: string
          data_nascimento: string | null
          email: string | null
          estado_civil: string | null
          id: string
          logradouro: string | null
          logradouro_empresa: string | null
          nacionalidade: string | null
          nome: string | null
          numero: string | null
          numero_empresa: string | null
          procurador_dados: Json | null
          profissao: string | null
          razao_social: string | null
          representante_dados: Json | null
          rg: string | null
          telefone: string | null
          tem_procurador: boolean | null
          tipo_pessoa: string
          uf: string | null
          uf_empresa: string | null
        }
        Insert: {
          cep?: string | null
          cep_empresa?: string | null
          cidade?: string | null
          cidade_empresa?: string | null
          cnpj?: string | null
          complemento?: string | null
          complemento_empresa?: string | null
          conjuge_dados?: Json | null
          contrato_id: string
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          estado_civil?: string | null
          id?: string
          logradouro?: string | null
          logradouro_empresa?: string | null
          nacionalidade?: string | null
          nome?: string | null
          numero?: string | null
          numero_empresa?: string | null
          procurador_dados?: Json | null
          profissao?: string | null
          razao_social?: string | null
          representante_dados?: Json | null
          rg?: string | null
          telefone?: string | null
          tem_procurador?: boolean | null
          tipo_pessoa: string
          uf?: string | null
          uf_empresa?: string | null
        }
        Update: {
          cep?: string | null
          cep_empresa?: string | null
          cidade?: string | null
          cidade_empresa?: string | null
          cnpj?: string | null
          complemento?: string | null
          complemento_empresa?: string | null
          conjuge_dados?: Json | null
          contrato_id?: string
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          estado_civil?: string | null
          id?: string
          logradouro?: string | null
          logradouro_empresa?: string | null
          nacionalidade?: string | null
          nome?: string | null
          numero?: string | null
          numero_empresa?: string | null
          procurador_dados?: Json | null
          profissao?: string | null
          razao_social?: string | null
          representante_dados?: Json | null
          rg?: string | null
          telefone?: string | null
          tem_procurador?: boolean | null
          tipo_pessoa?: string
          uf?: string | null
          uf_empresa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendedores_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
