#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*80);
 if(t==1){puts("6\niad dai aid rai ira lucifer");return 0;} if(t==2){puts("1\nx");return 0;}
 int n=t<5?20:200000; printf("%d\n",n); string base="lucifernebunsiramas";
 for(int i=0;i<n;i++){ string w;
  if(t==3||t==5){ int L=1+r()%3; for(int j=0;j<L;j++) w+='a'+r()%3; }
  else if(t==4||t==6){ int L=1+r()%20; for(int j=0;j<L;j++) w+='a'+r()%26; }
  else if(t==7){ w=base; shuffle(w.begin(),w.end(),r); }
  else if(t==8){ w="aaaaaaaaaaaaaaaaaaaa"; }
  else if(t==9){ int L=1+r()%20; for(int j=0;j<L;j++) w+='a'+r()%26; }
  else { w=string(20,'a'); for(int j=0;j<20;j++) w[j]='a'+r()%2; }
  printf("%s%c",w.c_str(),i%10==9?'\n':' '); } puts(""); }
