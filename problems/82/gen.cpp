#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*82);
 if(t==1){puts("4\nana 10 9 8\nbogdan 5 5 5\ncezar 9 9 9\ndan 1 1 1");return 0;} if(t==2){puts("1\nx 1 1 1");return 0;}
 int n=t<5?15:100000; printf("%d\n",n); set<string> S;
 while((int)S.size()<n){ string w; int L=(t==8?6:1+r()%(t<5?4:20)); for(int j=0;j<L;j++) w+='a'+r()%(t==8?8:26); S.insert(w); }
 vector<string> W(S.begin(),S.end()); shuffle(W.begin(),W.end(),r);
 for(auto&w:W){ int a=1+r()%10,b=1+r()%10,cc=1+r()%10; if(t==9) a=b=cc=10; if(t==4||t==10){ a=1+r()%2; b=1+r()%2; cc=1+r()%2; } printf("%s %d %d %d\n",w.c_str(),a,b,cc); } }
