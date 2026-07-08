import { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import { feeCellColors, feeStatusSymbol } from "@/lib/teacher-api";
import type { FeePaymentCell, FeeRegister, FeeRegisterStudent } from "@/lib/types/fees";

type FeeRegisterViewProps = {
  register: FeeRegister;
  onPaymentUpdate: (
    student: FeeRegisterStudent,
    month: number,
    amount: number,
  ) => Promise<void>;
};

type PaymentTarget = {
  student: FeeRegisterStudent;
  month: number;
  monthLabel: string;
  cell: FeePaymentCell;
};

function getCell(student: FeeRegisterStudent, month: number): FeePaymentCell {
  return (
    student.payments[month] ?? {
      status: "UPCOMING" as const,
      amount: 0,
    }
  );
}

export function FeeRegisterView({ register, onPaymentUpdate }: FeeRegisterViewProps) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [paymentTarget, setPaymentTarget] = useState<PaymentTarget | null>(null);
  const [amountInput, setAmountInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return register.students.filter((student) => {
      const matchesClass =
        classFilter === "all" || student.classId === classFilter;
      const matchesSearch =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.rollNumber.toLowerCase().includes(query) ||
        student.className.toLowerCase().includes(query);
      return matchesClass && matchesSearch;
    });
  }, [register.students, search, classFilter]);

  useEffect(() => {
    if (filteredStudents.length === 0) {
      setSelectedStudentId("");
      return;
    }
    if (!filteredStudents.some((s) => s.id === selectedStudentId)) {
      setSelectedStudentId(filteredStudents[0].id);
    }
  }, [filteredStudents, selectedStudentId]);

  const selectedIndex = filteredStudents.findIndex((s) => s.id === selectedStudentId);
  const selectedStudent =
    selectedIndex >= 0 ? filteredStudents[selectedIndex] : filteredStudents[0];

  function openPayment(student: FeeRegisterStudent, month: number, monthLabel: string) {
    const cell = getCell(student, month);
    if (cell.status === "UPCOMING") {
      return;
    }
    setPaymentTarget({ student, month, monthLabel, cell });
    setAmountInput(String(cell.amount || student.monthlyFee));
    setError(null);
  }

  async function handleSavePayment() {
    if (!paymentTarget) {
      return;
    }
    const amount = Number(amountInput);
    if (Number.isNaN(amount) || amount < 0 || amount > paymentTarget.student.monthlyFee) {
      setError(`Amount must be between 0 and ${paymentTarget.student.monthlyFee}`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onPaymentUpdate(paymentTarget.student, paymentTarget.month, amount);
      setPaymentTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update payment");
    } finally {
      setSaving(false);
    }
  }

  if (!selectedStudent) {
    return (
      <Card title="Student Fees">
        <Text style={styles.muted}>No students found for the selected filters.</Text>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      <Card title={`Fees — ${register.financialYearLabel}`}>
        <TextInput
          style={styles.search}
          placeholder="Search students..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={colors.textMuted}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          <Pressable
            style={[styles.chip, classFilter === "all" && styles.chipActive]}
            onPress={() => setClassFilter("all")}
          >
            <Text style={[styles.chipText, classFilter === "all" && styles.chipTextActive]}>
              All classes
            </Text>
          </Pressable>
          {register.classes.map((cls) => (
            <Pressable
              key={cls.id}
              style={[styles.chip, classFilter === cls.id && styles.chipActive]}
              onPress={() => setClassFilter(cls.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  classFilter === cls.id && styles.chipTextActive,
                ]}
              >
                {cls.className}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.studentNav}>
          <Button
            title="Previous"
            variant="outline"
            size="sm"
            disabled={selectedIndex <= 0}
            onPress={() =>
              setSelectedStudentId(filteredStudents[selectedIndex - 1].id)
            }
            style={styles.navBtn}
          />
          <Text style={styles.counter}>
            {selectedIndex + 1} / {filteredStudents.length}
          </Text>
          <Button
            title="Next"
            variant="outline"
            size="sm"
            disabled={selectedIndex >= filteredStudents.length - 1}
            onPress={() =>
              setSelectedStudentId(filteredStudents[selectedIndex + 1].id)
            }
            style={styles.navBtn}
          />
        </View>

        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{selectedStudent.name}</Text>
          <Text style={styles.studentMeta}>{selectedStudent.className}</Text>
          <Text style={styles.studentMeta}>
            Monthly fee: {formatCurrency(selectedStudent.monthlyFee)}
          </Text>
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendText}>P = Paid/Partial · U = Unpaid · - = Upcoming</Text>
        </View>

        <View style={styles.monthGrid}>
          {register.months.map(({ month, label }) => {
            const cell = getCell(selectedStudent, month);
            const palette = feeCellColors(cell.status);
            const isUpcoming = cell.status === "UPCOMING";

            return (
              <Pressable
                key={month}
                disabled={isUpcoming}
                style={[
                  styles.monthCell,
                  { backgroundColor: palette.bg },
                  isUpcoming && styles.monthCellDisabled,
                ]}
                onPress={() => openPayment(selectedStudent, month, label)}
              >
                <Text style={[styles.monthLabel, { color: palette.text }]}>
                  {label}
                </Text>
                <Text style={[styles.monthSymbol, { color: palette.text }]}>
                  {feeStatusSymbol(cell.status)}
                </Text>
                {cell.status === "PARTIAL" ? (
                  <Text style={[styles.monthAmount, { color: palette.text }]}>
                    {formatCurrency(cell.amount)}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Modal visible={!!paymentTarget} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {paymentTarget ? (
              <>
                <Text style={styles.modalTitle}>
                  {paymentTarget.monthLabel} — {paymentTarget.student.name}
                </Text>
                <Text style={styles.modalMeta}>
                  Max: {formatCurrency(paymentTarget.student.monthlyFee)}
                </Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="decimal-pad"
                  value={amountInput}
                  onChangeText={setAmountInput}
                  placeholder="Amount paid"
                  placeholderTextColor={colors.textMuted}
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <View style={styles.modalActions}>
                  <Button
                    title="Cancel"
                    variant="outline"
                    onPress={() => setPaymentTarget(null)}
                    style={styles.modalBtn}
                  />
                  <Button
                    title={saving ? "Saving..." : "Save"}
                    onPress={() => void handleSavePayment()}
                    disabled={saving}
                    style={styles.modalBtn}
                  />
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  chips: { flexGrow: 0 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.schoolNavy,
    borderColor: colors.schoolNavy,
  },
  chipText: {
    ...typography.caption,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  studentNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  navBtn: { flex: 1 },
  counter: {
    ...typography.caption,
    color: colors.textMuted,
  },
  studentInfo: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: spacing.md,
    gap: spacing.xs,
  },
  studentName: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
  },
  studentMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  legend: {
    paddingVertical: spacing.xs,
  },
  legendText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  monthCell: {
    width: "30%",
    minHeight: 72,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
    gap: 2,
  },
  monthCellDisabled: {
    opacity: 0.7,
  },
  monthLabel: {
    ...typography.caption,
  },
  monthSymbol: {
    fontSize: 16,
    fontWeight: "700",
  },
  monthAmount: {
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
    color: colors.text,
  },
  modalMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 18,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    ...typography.caption,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modalBtn: { flex: 1 },
  muted: { color: colors.textMuted },
});
