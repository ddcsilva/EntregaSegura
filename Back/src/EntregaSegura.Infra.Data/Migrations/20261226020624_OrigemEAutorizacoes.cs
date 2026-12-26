using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EntregaSegura.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class OrigemEAutorizacoes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "BlocoOrigem",
                table: "TB_ENTREGAS",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CondominioOrigem",
                table: "TB_ENTREGAS",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ConferidoEm",
                table: "TB_ENTREGAS",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ConferidoPor",
                table: "TB_ENTREGAS",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "DocumentoConferido",
                table: "TB_ENTREGAS",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EnderecoOrigem",
                table: "TB_ENTREGAS",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotivoSemCodigo",
                table: "TB_ENTREGAS",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OperadorId",
                table: "TB_ENTREGAS",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PortariaId",
                table: "TB_ENTREGAS",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "UnidadeOrigemId",
                table: "TB_ENTREGAS",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "Versao",
                table: "TB_ENTREGAS",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateTable(
                name: "TB_AUTORIZACOES_RETIRADA",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EntregaId = table.Column<int>(type: "int", nullable: false),
                    TitularId = table.Column<int>(type: "int", nullable: false),
                    MoradorId = table.Column<int>(type: "int", nullable: true),
                    Nome = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Email = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Codigo = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Token = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    ExpiraEm = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EncerradaEm = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Utilizada = table.Column<bool>(type: "bit", nullable: false),
                    Enviada = table.Column<bool>(type: "bit", nullable: false),
                    DataCriacao = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DataAtualizacao = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TB_AUTORIZACOES_RETIRADA", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TB_AUTORIZACOES_RETIRADA_TB_ENTREGAS_EntregaId",
                        column: x => x.EntregaId,
                        principalTable: "TB_ENTREGAS",
                        principalColumn: "ETG_ID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TB_CORRECOES_DESTINO",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MoradorAnteriorId = table.Column<int>(type: "int", nullable: false),
                    NovoMoradorId = table.Column<int>(type: "int", nullable: false),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    Instante = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EntregaId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TB_CORRECOES_DESTINO", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TB_CORRECOES_DESTINO_TB_ENTREGAS_EntregaId",
                        column: x => x.EntregaId,
                        principalTable: "TB_ENTREGAS",
                        principalColumn: "ETG_ID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_PortariaId_UnidadeOrigemId_ETG_STATUS",
                table: "TB_ENTREGAS",
                columns: new[] { "PortariaId", "UnidadeOrigemId", "ETG_STATUS" });

            migrationBuilder.CreateIndex(
                name: "IX_TB_AUTORIZACOES_RETIRADA_EntregaId",
                table: "TB_AUTORIZACOES_RETIRADA",
                column: "EntregaId");

            migrationBuilder.CreateIndex(
                name: "IX_TB_AUTORIZACOES_RETIRADA_MoradorId_ExpiraEm",
                table: "TB_AUTORIZACOES_RETIRADA",
                columns: new[] { "MoradorId", "ExpiraEm" });

            migrationBuilder.CreateIndex(
                name: "IX_TB_AUTORIZACOES_RETIRADA_Token",
                table: "TB_AUTORIZACOES_RETIRADA",
                column: "Token",
                unique: true,
                filter: "[Token] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_TB_CORRECOES_DESTINO_EntregaId",
                table: "TB_CORRECOES_DESTINO",
                column: "EntregaId");

            migrationBuilder.AddForeignKey(
                name: "FK_TB_ENTREGAS_TB_CONDOMINIOS_PortariaId",
                table: "TB_ENTREGAS",
                column: "PortariaId",
                principalTable: "TB_CONDOMINIOS",
                principalColumn: "CND_ID",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TB_ENTREGAS_TB_CONDOMINIOS_PortariaId",
                table: "TB_ENTREGAS");

            migrationBuilder.DropTable(
                name: "TB_AUTORIZACOES_RETIRADA");

            migrationBuilder.DropTable(
                name: "TB_CORRECOES_DESTINO");

            migrationBuilder.DropIndex(
                name: "IX_TB_ENTREGAS_PortariaId_UnidadeOrigemId_ETG_STATUS",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "BlocoOrigem",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "CondominioOrigem",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ConferidoEm",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ConferidoPor",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "DocumentoConferido",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "EnderecoOrigem",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "MotivoSemCodigo",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "OperadorId",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "PortariaId",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "UnidadeOrigemId",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "Versao",
                table: "TB_ENTREGAS");
        }
    }
}
