#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*78);
 if(t==1){puts("Iadul este Infinit si Eternal");return 0;} if(t==2){puts("X");return 0;} if(t==3){puts("   Lucifer   ");return 0;}
 int n=t<6?100:10000; string s; while((int)s.size()<n-40){ int sp=1+(t>6?r()%3:0); s+=string(sp,' '); int L=1+r()%(t==8?8:15); for(int i=0;i<L;i++) s+=(r()%2?'a':'A')+r()%26; }
 if(t==10) s=string(9990,'Z')+" "+string(9,'a'); puts(s.c_str()); }
