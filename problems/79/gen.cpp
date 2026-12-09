#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*79);
 if(t==1){puts("pacat peste pacat si iar pacat");return 0;} if(t==2){puts("iad");return 0;}
 int n=t<5?60:199970; int A=(t==3||t==8)?2:26; int ML=t==7?20:(t==8?3:6);
 string s; while(true){ int L=1+r()%ML; string w; for(int i=0;i<L;i++) w+='a'+r()%A; if(t==9) w="pacat"; if((int)(s.size()+w.size()+1)>n) break; if(!s.empty()) s+=' '; s+=w; }
 puts(s.c_str()); }
