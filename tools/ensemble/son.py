import wave,math,struct,random,sys
def son(p,g,n=16):
  random.seed(g); w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); o=[]
  for i in range(22050*n):
    t=i/22050; b=t*1.6%1; e=(.25+.75*math.exp(-b*4))*(.35 if t<3 else .8 if t<8 else 1 if t<13 else .4); o.append(struct.pack('<h',int(13000*e*(.7*math.sin(6.283*t*(110+55*(int(t*.8)%4)))+.3*random.uniform(-1,1)))))
  w.writeframes(b''.join(o)); w.close()
son('/tmp/demo.wav',1); son('/tmp/demo2.wav',5)
