using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EntregaSegura.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class AvisosDeRetirada : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ETG_INICIO_ENVIO",
                table: "TB_ENTREGAS",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CND_DIAS_ATRASO",
                table: "TB_CONDOMINIOS",
                type: "int",
                nullable: false,
                defaultValue: 3);

            migrationBuilder.AddColumn<int>(
                name: "CND_HORAS_LEMBRETE",
                table: "TB_CONDOMINIOS",
                type: "int",
                nullable: false,
                defaultValue: 72);

            migrationBuilder.CreateTable(
                name: "TB_AVISOS_ENTREGA",
                columns: table => new
                {
                    AVI_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    AVI_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC"),
                    AVI_ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ETG_ID = table.Column<int>(type: "int", nullable: false),
                    MOR_ID = table.Column<int>(type: "int", nullable: false),
                    AVI_TIPO = table.Column<int>(type: "int", nullable: false),
                    AVI_INSTANTE = table.Column<DateTime>(type: "datetime2", nullable: false),
                    AVI_ENVIADO = table.Column<bool>(type: "bit", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TB_AVISOS_ENTREGA", x => x.AVI_ID);
                    table.ForeignKey(
                        name: "FK_TB_AVISOS_ENTREGA_TB_ENTREGAS_ETG_ID",
                        column: x => x.ETG_ID,
                        principalTable: "TB_ENTREGAS",
                        principalColumn: "ETG_ID",
                        onDelete: ReferentialAction.Cascade);
                });

            // A versão anterior só conhecia o instante do último aviso confirmado.
            migrationBuilder.Sql("""
                INSERT INTO TB_AVISOS_ENTREGA
                    (ETG_ID, MOR_ID, AVI_TIPO, AVI_INSTANTE, AVI_ENVIADO, AVI_DATA_CRIACAO, AVI_DATA_ATUALIZACAO)
                SELECT ETG_ID, MOR_ID, 1, ETG_DATA_NOTIFICACAO, 1, ETG_DATA_NOTIFICACAO, ETG_DATA_NOTIFICACAO
                FROM TB_ENTREGAS WHERE ETG_DATA_NOTIFICACAO IS NOT NULL
                """);

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_ETG_STATUS_ETG_DATA_NOTIFICACAO",
                table: "TB_ENTREGAS",
                columns: new[] { "ETG_STATUS", "ETG_DATA_NOTIFICACAO" });

            migrationBuilder.CreateIndex(
                name: "IX_TB_AVISOS_ENTREGA_ETG_ID_AVI_INSTANTE",
                table: "TB_AVISOS_ENTREGA",
                columns: new[] { "ETG_ID", "AVI_INSTANTE" });

            migrationBuilder.CreateIndex(
                name: "IX_TB_AVISOS_ENTREGA_ETG_ID_MOR_ID",
                table: "TB_AVISOS_ENTREGA",
                columns: new[] { "ETG_ID", "MOR_ID" },
                unique: true,
                filter: "[AVI_TIPO] = 3");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TB_AVISOS_ENTREGA");

            migrationBuilder.DropIndex(
                name: "IX_TB_ENTREGAS_ETG_STATUS_ETG_DATA_NOTIFICACAO",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ETG_INICIO_ENVIO",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "CND_DIAS_ATRASO",
                table: "TB_CONDOMINIOS");

            migrationBuilder.DropColumn(
                name: "CND_HORAS_LEMBRETE",
                table: "TB_CONDOMINIOS");
        }
    }
}
