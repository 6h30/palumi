// Hội thoại có điều kiện, viết sẵn (không gọi LLM). Mỗi câu có cả tiếng Anh và tiếng Việt.
// Mỗi loài có 10 câu đặc trưng; mỗi câu gắn các mood mà nó phù hợp.
// Test trong src/config/dialogues.test.ts kiểm tra mỗi loài có ≥5 câu cho từng mood.
import type { Bi } from "../i18n/lang";

export type Mood = "happy" | "ok" | "sad" | "tired" | "worried";

export const MOODS: { id: Mood; label: Bi; icon: string }[] = [
  { id: "happy", label: { en: "Happy", vi: "Vui" }, icon: "happy" },
  { id: "ok", label: { en: "Okay", vi: "Bình thường" }, icon: "okay" },
  { id: "sad", label: { en: "Sad", vi: "Buồn" }, icon: "sad" },
  { id: "tired", label: { en: "Tired", vi: "Mệt" }, icon: "tired" },
  { id: "worried", label: { en: "Worried", vi: "Lo" }, icon: "worried" },
];

export interface DialogueLine {
  id: string;
  speciesId: string;
  text: Bi;
  moods: Mood[];
}

const l = (en: string, vi: string): Bi => ({ en, vi });

export const SPECIES_LINES: DialogueLine[] = [
  // 01 Thỏ Đào
  { id: "rabbit-01", speciesId: "01-pink-rabbit", text: l("I'm a bit lazy today, but having you here makes it easier.", "Hôm nay mình hơi lười, nhưng có bạn bên cạnh thì đỡ lười hơn đó."), moods: ["ok", "tired", "happy"] },
  { id: "rabbit-02", speciesId: "01-pink-rabbit", text: l("Where did I hide that fake carrot... oh well, your smile is enough.", "Cà rốt giả mình giấu đâu rồi nhỉ... à, bạn cười là được rồi."), moods: ["happy", "ok", "worried"] },
  { id: "rabbit-03", speciesId: "01-pink-rabbit", text: l("I'll hop once for you. Actually, let me lie down first.", "Mình nhảy một cái cho bạn xem. Thôi, nằm nghỉ chút đã."), moods: ["tired", "ok"] },
  { id: "rabbit-04", speciesId: "01-pink-rabbit", text: l("It's okay to be sad. Sitting together for a while is enough.", "Buồn cũng không sao. Ngồi cạnh nhau một lúc là đủ rồi."), moods: ["sad", "worried"] },
  { id: "rabbit-05", speciesId: "01-pink-rabbit", text: l("What's worrying you? I'll hop around you a little.", "Lo gì thế? Mình nhảy nhẹ quanh bạn một vòng nhé."), moods: ["worried", "sad"] },
  { id: "rabbit-06", speciesId: "01-pink-rabbit", text: l("Hearing you talk already makes me feel less tired.", "Nghe bạn kể là mình thấy đỡ mệt hẳn."), moods: ["tired", "sad", "ok"] },
  { id: "rabbit-07", speciesId: "01-pink-rabbit", text: l("I found a big leaf today! Look!", "Hôm nay mình tìm được một chiếc lá to, cho bạn xem nè!"), moods: ["happy"] },
  { id: "rabbit-08", speciesId: "01-pink-rabbit", text: l("Are you okay? You don't have to answer loudly, I'm just asking.", "Bạn có ổn không? Không cần trả lời to đâu, mình chỉ hỏi thôi."), moods: ["worried", "ok", "sad"] },
  { id: "rabbit-09", speciesId: "01-pink-rabbit", text: l("I'm lazy, sure, but I still think about you.", "Mình lười thật, nhưng mình vẫn nhớ bạn đấy."), moods: ["sad", "tired", "happy"] },
  { id: "rabbit-10", speciesId: "01-pink-rabbit", text: l("Let's slow down together. No rush.", "Mình chậm lại một nhịp với bạn nhé, không vội đâu."), moods: ["tired", "worried", "ok", "happy"] },

  // 02 Mèo Bông
  { id: "teal-01", speciesId: "02-teal-cat", text: l("What could be in that box? Want to open it?", "Hộp này có gì nhỉ? Bạn mở thử không?"), moods: ["happy", "ok"] },
  { id: "teal-02", speciesId: "02-teal-cat", text: l("My tail is tapping the toy. Gently.", "Đuôi mình đang chạm vào đồ chơi, nhẹ thôi."), moods: ["happy", "ok"] },
  { id: "teal-03", speciesId: "02-teal-cat", text: l("I don't say much, but I notice you.", "Mình ít nói, nhưng mình để ý bạn lắm."), moods: ["ok", "sad", "worried", "tired"] },
  { id: "teal-04", speciesId: "02-teal-cat", text: l("Tired? I'll sit with you. We can be quiet.", "Mệt à? Mình ngồi cạnh bạn, yên lặng cũng được."), moods: ["tired", "sad"] },
  { id: "teal-05", speciesId: "02-teal-cat", text: l("I think you need a soft place today. Am I right?", "Mình đoán hôm nay bạn cần một chỗ êm. Đúng không?"), moods: ["tired", "worried", "sad"] },
  { id: "teal-06", speciesId: "02-teal-cat", text: l("A little worried? I'll stay close to you.", "Có chút lo đúng không? Mình đứng gần bạn một chút."), moods: ["worried", "sad"] },
  { id: "teal-07", speciesId: "02-teal-cat", text: l("There was a ball of yarn behind the box. I guessed right!", "Sau hộp kia có một cuộn len. Mình đoán đúng rồi!"), moods: ["happy"] },
  { id: "teal-08", speciesId: "02-teal-cat", text: l("I don't talk much, but my tail is waving for you.", "Mình không biết nói nhiều, nhưng đuôi mình đang vẫy đó."), moods: ["happy", "ok", "tired"] },
  { id: "teal-09", speciesId: "02-teal-cat", text: l("Tell me, I'm listening. You don't have to, either.", "Bạn kể đi, mình nghe. Không kể cũng được."), moods: ["sad", "worried", "ok", "tired"] },
  { id: "teal-10", speciesId: "02-teal-cat", text: l("I chased a little light... and forgot it. Time to rest.", "Mình đuổi theo một đốm sáng... rồi quên mất. Nghỉ thôi."), moods: ["tired", "ok", "happy", "worried"] },

  // 03 Mèo Sọc
  { id: "striped-01", speciesId: "03-purple-cat", text: l("Today I allow the two of us to be lazy together.", "Hôm nay mình cho phép hai đứa cùng lười."), moods: ["tired", "ok", "happy"] },
  { id: "striped-02", speciesId: "03-purple-cat", text: l("Oh? You're here. I was thinking about something... I forgot.", "Ơ? Bạn tới rồi à. Mình đang nghĩ chuyện gì đó... quên mất rồi."), moods: ["ok", "happy"] },
  { id: "striped-03", speciesId: "03-purple-cat", text: l("Find the difference? I see it... wait, no, I don't.", "Tìm chỗ khác nhau hả? Mình thấy hết... à không, mình chưa thấy."), moods: ["happy", "ok"] },
  { id: "striped-04", speciesId: "03-purple-cat", text: l("Sad? That can wait until tomorrow. Let's just sit here.", "Buồn hả? Chuyện đó để mai nghĩ, bây giờ ngồi đây đã."), moods: ["sad", "worried"] },
  { id: "striped-05", speciesId: "03-purple-cat", text: l("Worried? Lie down with me. Worrying works lying down too.", "Lo à? Thôi, mình nằm cạnh bạn, lo cũng nằm được."), moods: ["worried", "tired"] },
  { id: "striped-06", speciesId: "03-purple-cat", text: l("Can I nap for a bit? You keep an eye on the house.", "Mình ngủ trưa một chút được không? Bạn trông nhà nhé."), moods: ["tired", "sad"] },
  { id: "striped-07", speciesId: "03-purple-cat", text: l("That shadow on the wall looks just like me, don't you think?", "Cái bóng trên tường giống mình quá, bạn thấy không?"), moods: ["happy"] },
  { id: "striped-08", speciesId: "03-purple-cat", text: l("It's fine. You don't have to explain anything.", "Không sao đâu, không cần giải thích gì cả."), moods: ["sad", "worried", "ok", "tired"] },
  { id: "striped-09", speciesId: "03-purple-cat", text: l("I'm a bit puzzled, but I'm glad you stopped by.", "Mình hơi ngơ ngác, nhưng vui khi bạn ghé nhà."), moods: ["happy", "ok", "sad", "worried"] },
  { id: "striped-10", speciesId: "03-purple-cat", text: l("Take it slow. There's always a place to rest.", "Ngồi chậm thôi. Ngày nào cũng có chỗ để nghỉ."), moods: ["tired", "worried", "sad"] },

  // 04 Gấu Mầm
  { id: "bear-01", speciesId: "04-green-unicorn", text: l("Um... could I sit a little closer to you?", "Mình... mình ngồi gần bạn một chút được không?"), moods: ["sad", "worried", "ok", "tired"] },
  { id: "bear-02", speciesId: "04-green-unicorn", text: l("Breathe slowly with me. In... out. That's all.", "Thở chậm với mình nhé. Vào, ra. Vậy là được rồi."), moods: ["tired", "worried", "ok"] },
  { id: "bear-03", speciesId: "04-green-unicorn", text: l("I'm so happy you came. I'm just a little shy.", "Hôm nay bạn đến, mình vui lắm, chỉ là hơi ngại thôi."), moods: ["happy", "ok", "worried"] },
  { id: "bear-04", speciesId: "04-green-unicorn", text: l("I have a tiny flower to show you.", "Mình có một bông hoa nhỏ muốn cho bạn xem."), moods: ["happy"] },
  { id: "bear-05", speciesId: "04-green-unicorn", text: l("Rest if you're tired. No one will blame you.", "Mệt thì nghỉ, không ai trách đâu."), moods: ["tired", "sad"] },
  { id: "bear-06", speciesId: "04-green-unicorn", text: l("I'm not good at talking, but I really like listening to you.", "Mình không giỏi nói chuyện, nhưng nghe bạn thì mình thích lắm."), moods: ["sad", "ok", "happy"] },
  { id: "bear-07", speciesId: "04-green-unicorn", text: l("If you're worried, I'd hold your hand... oh, I don't have hands. Hee.", "Lo lắng thì mình nắm tay bạn chút nhé... à, mình không có tay, hì."), moods: ["worried", "ok", "sad"] },
  { id: "bear-08", speciesId: "04-green-unicorn", text: l("Honey is so sweet. Want to try some?", "Mật ong ngọt ngọt, bạn thử không?"), moods: ["happy", "ok"] },
  { id: "bear-09", speciesId: "04-green-unicorn", text: l("It's quiet here. I feel comfortable.", "Ở đây yên tĩnh, mình thấy dễ chịu."), moods: ["tired", "ok", "happy"] },
  { id: "bear-10", speciesId: "04-green-unicorn", text: l("I'm a little sad, but you coming makes it better.", "Mình buồn một chút, nhưng bạn đến là đỡ rồi."), moods: ["sad", "tired", "worried"] },

  // 05 Chim Bơ
  { id: "penguin-01", speciesId: "05-yellow-penguin", text: l("Oops! I just slipped, but I'm fine!", "Ối! Mình vừa trượt một cái, nhưng mình ổn!"), moods: ["happy", "ok", "worried"] },
  { id: "penguin-02", speciesId: "05-yellow-penguin", text: l("Want to catch stars with me? Sliding is fun too.", "Bạn có muốn cùng mình bắt sao không? Trượt cũng vui mà."), moods: ["happy", "worried"] },
  { id: "penguin-03", speciesId: "05-yellow-penguin", text: l("I'm a bit nervous... but once I worry, I get excited.", "Mình hơi lo... nhưng lo xong là mình lại hăng lên."), moods: ["worried", "ok"] },
  { id: "penguin-04", speciesId: "05-yellow-penguin", text: l("Tired? I'll stand still with you.", "Mệt rồi hả? Mình đứng yên cùng bạn nè."), moods: ["tired", "sad"] },
  { id: "penguin-05", speciesId: "05-yellow-penguin", text: l("It's fine. My falls don't hurt, I'm just a little embarrassed.", "Không sao, mình ngã cũng không đau, chỉ là hơi xấu hổ."), moods: ["sad", "ok", "worried"] },
  { id: "penguin-06", speciesId: "05-yellow-penguin", text: l("I got too excited today. Let's slow down a little.", "Hôm nay mình hăng quá, giờ chậm lại xíu nha."), moods: ["tired", "ok", "happy"] },
  { id: "penguin-07", speciesId: "05-yellow-penguin", text: l("That star is huge! I'll catch it.", "Ngôi sao kia to ghê! Mình sẽ bắt được nó."), moods: ["happy"] },
  { id: "penguin-08", speciesId: "05-yellow-penguin", text: l("Don't be shy about being sad. I'm still here.", "Buồn thì đừng ngại, mình vẫn ở đây."), moods: ["sad", "worried", "tired"] },
  { id: "penguin-09", speciesId: "05-yellow-penguin", text: l("When you smile, I feel so reassured.", "Bạn cười là mình thấy yên tâm lắm."), moods: ["happy", "ok", "sad", "tired"] },
  { id: "penguin-10", speciesId: "05-yellow-penguin", text: l("Slow is fine. I'd rather sit next to you than run.", "Chậm thôi, mình thích ngồi cạnh bạn hơn là chạy."), moods: ["tired", "ok", "worried", "sad"] },

  // 06 Kỳ Giông Mây
  { id: "axolotl-01", speciesId: "06-blue-axolotl", text: l("I'm dreaming about blue bubbles. Can you see them?", "Mình đang mơ thấy bong bóng màu xanh, bạn có thấy không?"), moods: ["happy", "tired", "ok"] },
  { id: "axolotl-02", speciesId: "06-blue-axolotl", text: l("Tap the bubbles that match mine!", "Chạm bong bóng cùng màu với mình nhé!"), moods: ["happy", "worried"] },
  { id: "axolotl-03", speciesId: "06-blue-axolotl", text: l("Floating like this feels so nice... can you sit by me?", "Lơ mơ thế này dễ chịu quá... bạn ngồi cạnh được không?"), moods: ["tired", "ok"] },
  { id: "axolotl-04", speciesId: "06-blue-axolotl", text: l("Sad? Bubbles deflate sometimes too, then they float up again.", "Buồn hả? Bong bóng cũng có lúc xẹp mà, rồi nó nổi lại."), moods: ["sad", "worried"] },
  { id: "axolotl-05", speciesId: "06-blue-axolotl", text: l("Worried? Breathe slowly. The bubbles will drift gently.", "Lo lắng à? Thở chậm một chút, bong bóng sẽ bay nhẹ thôi."), moods: ["worried", "tired", "sad"] },
  { id: "axolotl-06", speciesId: "06-blue-axolotl", text: l("I'm a little dreamy today. Don't let me fall asleep, okay?", "Hôm nay mình hơi mơ màng, đừng để mình ngủ quên nha."), moods: ["tired", "ok", "happy", "worried"] },
  { id: "axolotl-07", speciesId: "06-blue-axolotl", text: l("Pink, purple, blue! Which color do you like?", "Có màu hồng, màu tím, màu xanh! Bạn thích màu nào?"), moods: ["happy", "ok"] },
  { id: "axolotl-08", speciesId: "06-blue-axolotl", text: l("You don't have to say anything. I'm just floating.", "Không cần nói gì cũng được, mình đang nổi lềnh bềnh."), moods: ["sad", "tired", "ok"] },
  { id: "axolotl-09", speciesId: "06-blue-axolotl", text: l("I don't dislike anyone. You're the same, right?", "Mình không ghét ai hết. Bạn cũng vậy đúng không?"), moods: ["happy", "ok", "sad"] },
  { id: "axolotl-10", speciesId: "06-blue-axolotl", text: l("Slow down. Bubbles like to wait too.", "Chậm lại đi, bong bóng cũng thích đợi."), moods: ["tired", "worried", "ok", "sad"] },

  // 07 Chuối Chu
  { id: "banana-01", speciesId: "07-banana", text: l("I just slipped. Want to rate that move?", "Mình vừa trượt một cái. Bạn có muốn chấm điểm pha đó không?"), moods: ["happy", "ok", "sad"] },
  { id: "banana-02", speciesId: "07-banana", text: l("Balancing is hard, but with you helping, I can do it.", "Giữ thăng bằng khó ghê, nhưng bạn giúp là mình làm được."), moods: ["happy", "worried", "tired"] },
  { id: "banana-03", speciesId: "07-banana", text: l("Tired? Me too. I've slipped so many times.", "Mệt hả? Mình cũng mệt, mình trượt nhiều quá rồi."), moods: ["tired", "sad"] },
  { id: "banana-04", speciesId: "07-banana", text: l("If you're sad, I'll tell you about my banana-peel slips to make you laugh.", "Nếu bạn buồn, mình kể chuyện trượt vỏ chuối cho bạn cười."), moods: ["sad", "worried"] },
  { id: "banana-05", speciesId: "07-banana", text: l("I worry I'll fall again, but it's fine with you standing here.", "Mình lo là sẽ ngã nữa, nhưng bạn đứng cạnh thì ổn."), moods: ["worried", "ok", "happy"] },
  { id: "banana-06", speciesId: "07-banana", text: l("Sit and rest. I won't run. Slip, then rest again.", "Ngồi nghỉ đi, mình không chạy đâu, trượt rồi lại nghỉ."), moods: ["tired", "ok"] },
  { id: "banana-07", speciesId: "07-banana", text: l("I'm so silly today. Have you laughed yet?", "Hôm nay mình hài quá, bạn cười chưa?"), moods: ["happy"] },
  { id: "banana-08", speciesId: "07-banana", text: l("Not everything has to be fun. Being sad is okay too.", "Không phải cái gì cũng phải vui. Buồn cũng được."), moods: ["sad", "ok", "tired"] },
  { id: "banana-09", speciesId: "07-banana", text: l("I'm here. You don't have to do anything.", "Mình ở đây, không cần làm gì hết."), moods: ["tired", "sad", "ok", "worried"] },
  { id: "banana-10", speciesId: "07-banana", text: l("Let's play a little. I promise not to slip. Promise.", "Chơi một chút nhé, mình hứa không trượt. Hứa đó."), moods: ["happy", "ok", "worried"] },

  // 08 Dưa Tròn
  { id: "watermelon-01", speciesId: "08-watermelon", text: l("Mm. You're here.", "Ừ. Bạn đến rồi."), moods: ["ok", "happy"] },
  { id: "watermelon-02", speciesId: "08-watermelon", text: l("Roll slowly. Enjoying the path is enough.", "Lăn chậm thôi, ngắm đường đi là đủ rồi."), moods: ["ok", "tired", "sad"] },
  { id: "watermelon-03", speciesId: "08-watermelon", text: l("So cool. Sit down with me too.", "Mát quá. Bạn cũng ngồi xuống đi."), moods: ["happy", "tired", "ok"] },
  { id: "watermelon-04", speciesId: "08-watermelon", text: l("Sad. Yes, I understand.", "Buồn. Ừ, mình hiểu."), moods: ["sad", "ok", "worried"] },
  { id: "watermelon-05", speciesId: "08-watermelon", text: l("Don't worry. Everything follows its own pace.", "Đừng lo, mọi thứ đi theo nhịp của nó."), moods: ["worried", "ok", "tired", "sad"] },
  { id: "watermelon-06", speciesId: "08-watermelon", text: l("Rest if tired. I'm here.", "Mệt thì nghỉ. Mình ở đây."), moods: ["tired", "sad", "worried"] },
  { id: "watermelon-07", speciesId: "08-watermelon", text: l("So happy. I like this.", "Vui quá. Mình thích cái này."), moods: ["happy"] },
  { id: "watermelon-08", speciesId: "08-watermelon", text: l("It's so peaceful today.", "Hôm nay yên bình thật."), moods: ["ok", "happy", "tired"] },
  { id: "watermelon-09", speciesId: "08-watermelon", text: l("Silence is also a way to talk.", "Im lặng cũng là một cách trò chuyện."), moods: ["sad", "ok", "worried"] },
  { id: "watermelon-10", speciesId: "08-watermelon", text: l("The path is long, but there's no hurry.", "Đường vẽ dài nhưng không vội."), moods: ["happy", "ok", "worried", "tired"] },

  // 09 Bánh Xe Lăn
  { id: "wheel-01", speciesId: "09-tire", text: l("Hey! You're here, let's go collect things together!", "Ê! Bạn đến rồi, đi nhặt đồ với mình nào!"), moods: ["happy"] },
  { id: "wheel-02", speciesId: "09-tire", text: l("I'm rolling so fast, wait for me!", "Mình lăn nhanh quá, chờ mình chút nha!"), moods: ["happy", "ok"] },
  { id: "wheel-03", speciesId: "09-tire", text: l("Out of breath... a short rest, then I'll go again.", "Hết hơi rồi... nghỉ tí, tí nữa chạy tiếp."), moods: ["tired", "ok", "sad"] },
  { id: "wheel-04", speciesId: "09-tire", text: l("Sad? Try rolling one circle, maybe it helps.", "Buồn hả? Thử lăn một vòng xem có đỡ không."), moods: ["sad", "worried"] },
  { id: "wheel-05", speciesId: "09-tire", text: l("Worried? I'll roll in circles to clear your head.", "Lo á? Mình chạy vòng vòng để đầu óc thoáng hơn nè."), moods: ["worried", "ok", "sad"] },
  { id: "wheel-06", speciesId: "09-tire", text: l("If you're tired, lie down. I'll wait.", "Mệt thì nằm xuống, mình đợi."), moods: ["tired", "sad", "worried"] },
  { id: "wheel-07", speciesId: "09-tire", text: l("Something fell over there. I picked it up!", "Vật rơi kia kìa, mình nhặt được rồi!"), moods: ["happy"] },
  { id: "wheel-08", speciesId: "09-tire", text: l("I'm spinning a lot. Are you getting dizzy?", "Mình hơi xoay nhiều, bạn có chóng mặt không?"), moods: ["ok", "happy", "worried", "tired"] },
  { id: "wheel-09", speciesId: "09-tire", text: l("When I'm sad, I stay still. I'll wait until you want to move.", "Lúc buồn thì mình đứng yên. Chờ tới khi bạn muốn."), moods: ["sad", "ok", "tired", "worried"] },
  { id: "wheel-10", speciesId: "09-tire", text: l("Play, rest, then play again!", "Chơi xong nghỉ, nghỉ xong chơi tiếp!"), moods: ["happy", "tired", "ok"] },

  // 10 Nồi Cơm Ấm
  { id: "rice-01", speciesId: "10-rice-cooker", text: l("Sit here and rest a little. I'll keep a warm spot for you.", "Ngồi đây nghỉ một chút nhé. Mình giữ chỗ ấm cho bạn."), moods: ["tired", "ok", "happy"] },
  { id: "rice-02", speciesId: "10-rice-cooker", text: l("My steam is rising. Warm enough for you?", "Hơi nước của mình đang bay lên đó, ấm không?"), moods: ["happy", "ok"] },
  { id: "rice-03", speciesId: "10-rice-cooker", text: l("You came early today. I'm so glad.", "Hôm nay bạn đến sớm, mình vui lắm."), moods: ["happy"] },
  { id: "rice-04", speciesId: "10-rice-cooker", text: l("If you're sad, I'll warm up a little to warm your heart.", "Buồn thì mình hâm nóng một chút cho lòng ấm."), moods: ["sad", "worried"] },
  { id: "rice-05", speciesId: "10-rice-cooker", text: l("It's fine to worry. This warmth is for you.", "Lo cũng không sao. Hơi ấm này dành cho bạn."), moods: ["worried", "sad", "ok", "tired"] },
  { id: "rice-06", speciesId: "10-rice-cooker", text: l("I'm getting sleepy... but I'm still keeping watch over you.", "Mình hơi buồn ngủ rồi... nhưng vẫn canh bạn."), moods: ["tired", "ok", "sad", "worried"] },
  { id: "rice-07", speciesId: "10-rice-cooker", text: l("We have enough ingredients. I'll cook a little more.", "Nguyên liệu đã đủ, mình nấu thêm chút xíu nhé."), moods: ["happy", "ok"] },
  { id: "rice-08", speciesId: "10-rice-cooker", text: l("If you're tired, lean on me. I'm warm.", "Mệt thì dựa vào mình, mình ấm mà."), moods: ["tired", "sad", "ok", "worried"] },
  { id: "rice-09", speciesId: "10-rice-cooker", text: l("You don't have to do anything. Just let me keep you warm.", "Không cần làm gì cả, cứ để mình ấm cho bạn."), moods: ["sad", "worried", "ok", "tired"] },
  { id: "rice-10", speciesId: "10-rice-cooker", text: l("Dinner tonight is so good. Let's eat together.", "Bữa ăn nay ngon lắm đó, cùng ăn nha."), moods: ["happy", "ok"] },
];

export const CHECKIN_NEEDS: { id: CheckinNeed; label: Bi }[] = [
  { id: "sit", label: l("Sit with me", "Ngồi cùng") },
  { id: "laugh", label: l("Make me smile", "Làm mình cười") },
  { id: "play", label: l("Let's play", "Chơi một chút") },
];

export type CheckinNeed = "sit" | "laugh" | "play";

// Phản hồi ngắn theo nhu cầu người chơi chọn. Không gây áp lực, không đòi chia sẻ.
export const NEED_LINES: Record<CheckinNeed, Bi[]> = {
  sit: [l("Sit here with me for a while.", "Ngồi đây với mình một lúc nhé."), l("Just having you beside me is enough.", "Có bạn ngồi cạnh là đủ rồi.")],
  laugh: [l("Hee, let me tell you a funny story.", "Hì, mình kể chuyện vui cho bạn nghe nhé."), l("I'll do a silly trick for you!", "Mình làm trò ngố một chút nha!")],
  play: [l("Then let's play a little. No rush.", "Vậy mình chơi một chút, không cần vội."), l("Come on, let's try a little game!", "Đi, mình thử một trò nhỏ nào!")],
};

// Lời chào và phản hồi theo sự kiện. {name} được thay bằng tên pet.
export const EVENT_LINES = {
  greet: [
    l("Hi, I'm {name}!", "Chào bạn, mình là {name} đây!"),
    l("{name} has been waiting for you.", "{name} chờ bạn từ nãy giờ đó."),
    l("You're back! Let me tell you a little story.", "Bạn về rồi! Mình kể bạn nghe chuyện nhỏ nhé."),
  ],
  return: [
    l("It's been so long. I missed you.", "Lâu rồi không gặp, mình nhớ bạn lắm."),
    l("It's okay. You're back, that's all that matters.", "Không sao đâu, bạn về là được rồi."),
    l("The house is still here, and so am I.", "Nhà vẫn ở đây, mình cũng vậy."),
  ],
  sleep: [
    l("I'm so sleepy. Good night!", "Mình buồn ngủ quá, chúc bạn ngủ ngon nhé."),
    l("Shh... {name} is sleeping. Keep an eye on the house, I won't mind.", "Suỵt... {name} đang ngủ. Bạn cứ xem nhà, mình không giận đâu."),
  ],
  hungry: [
    l("My tummy is a bit empty... could you feed me?", "Bụng mình hơi đói... bạn cho mình một bữa nhé?"),
    l("I'm a little hungry. Feed me whenever you can.", "Mình thấy hơi đói. Khi nào tiện thì cho mình ăn nha."),
  ],
  grown: [l("I'm all grown up! Thanks for taking care of me these past days.", "Mình lớn rồi! Cảm ơn bạn đã chăm mình suốt mấy ngày qua.")],
  memory: [l("Today is my seventh day with you. I'll keep this memory.", "Hôm nay là ngày thứ bảy mình ở cùng bạn. Mình giữ kỷ niệm này nhé.")],
  choiceThanks: [
    l("Thanks for being here with me.", "Cảm ơn bạn đã ở cùng mình."),
    l("I feel warmer now.", "Mình thấy ấm lòng hơn rồi."),
    l("You don't need to do anything else. Just being here is enough.", "Bạn không cần làm gì thêm đâu, chỉ cần ở đây là đủ."),
  ],
  skipped: [l("That's okay. Whenever you want to chat, I'm here.", "Không sao, lúc nào muốn trò chuyện thì mình vẫn đây.")],
} as const;
