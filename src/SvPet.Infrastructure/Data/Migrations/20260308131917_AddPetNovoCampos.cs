using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SvPet.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPetNovoCampos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Clubinho",
                table: "Pets",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateOnly>(
                name: "UltimaVacina",
                table: "Pets",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "UltimoVermifugo",
                table: "Pets",
                type: "date",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AgendamentosRecorrentes",
                columns: table => new
                {
                    AgendamentoRecorrenteId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    TutorId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    PetId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    ServicoId = table.Column<Guid>(type: "char(36)", nullable: true, collation: "ascii_general_ci"),
                    DiaSemana = table.Column<int>(type: "int", nullable: false),
                    HoraInicio = table.Column<TimeOnly>(type: "time(6)", nullable: false),
                    Frequencia = table.Column<int>(type: "int", nullable: false),
                    DataInicio = table.Column<DateOnly>(type: "date", nullable: false),
                    DataFim = table.Column<DateOnly>(type: "date", nullable: false),
                    Ativo = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    Observacoes = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    CreatedBy = table.Column<string>(type: "varchar(36)", maxLength: 36, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    UpdatedBy = table.Column<string>(type: "varchar(36)", maxLength: 36, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsDeleted = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    DeletedBy = table.Column<string>(type: "varchar(36)", maxLength: 36, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AgendamentosRecorrentes", x => x.AgendamentoRecorrenteId);
                    table.ForeignKey(
                        name: "FK_AgendamentosRecorrentes_Pets_PetId",
                        column: x => x.PetId,
                        principalTable: "Pets",
                        principalColumn: "PetId",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_AgendamentosRecorrentes_Servicos_ServicoId",
                        column: x => x.ServicoId,
                        principalTable: "Servicos",
                        principalColumn: "ServicoId",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_AgendamentosRecorrentes_Tutores_TutorId",
                        column: x => x.TutorId,
                        principalTable: "Tutores",
                        principalColumn: "TutorId",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_AgendamentosRecorrentes_PetId",
                table: "AgendamentosRecorrentes",
                column: "PetId");

            migrationBuilder.CreateIndex(
                name: "IX_AgendamentosRecorrentes_ServicoId",
                table: "AgendamentosRecorrentes",
                column: "ServicoId");

            migrationBuilder.CreateIndex(
                name: "IX_AgendRecorrentes_DiaSemana_Datas",
                table: "AgendamentosRecorrentes",
                columns: new[] { "DiaSemana", "DataInicio", "DataFim" });

            migrationBuilder.CreateIndex(
                name: "IX_AgendRecorrentes_IsDeleted",
                table: "AgendamentosRecorrentes",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_AgendRecorrentes_TutorId",
                table: "AgendamentosRecorrentes",
                column: "TutorId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AgendamentosRecorrentes");

            migrationBuilder.DropColumn(
                name: "Clubinho",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "UltimaVacina",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "UltimoVermifugo",
                table: "Pets");
        }
    }
}
