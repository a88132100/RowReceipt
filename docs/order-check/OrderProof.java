import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;

/** Synthetic Java 17 responses. The count remains numeric in both formats. */
public final class OrderProof {
    public record Numeric(long id, String item, int count) {}
    public record Exact(@JsonFormat(shape = JsonFormat.Shape.STRING) long id,
                        String item, int count) {}

    public static void main(String[] args) throws Exception {
        var mapper = new ObjectMapper();
        var orders = List.of(
            new Numeric(9007199254740992L, "TEA", 2),
            new Numeric(9007199254740993L, "CUP", 1)
        );
        var exact = orders.stream().map(o -> new Exact(o.id(), o.item(), o.count())).toList();
        System.out.println(mapper.writeValueAsString(orders));
        System.out.println(mapper.writeValueAsString(exact));
        // Signed-long edge cases for the optional cross-runtime test.
        long[] ids = {1L, 42L, 2_147_483_647L, 2_147_483_648L, (1L << 53) - 1,
                      1L << 53, (1L << 53) + 1, (1L << 53) + 2, Long.MAX_VALUE - 1,
                      Long.MAX_VALUE};
        for (long id : ids) {
            System.out.println(mapper.writeValueAsString(new Exact(id, "DEMO", 1)));
        }
    }
}
