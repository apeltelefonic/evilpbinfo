#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*431);
if(t==1){puts("Iadul e cald.");return 0;}
if(t==2){puts("a");return 0;}
int n=t<5?60:100000;string s;string sep=" ,.;!?-0123";
while((int)s.size()<n){int L=r()%(t==9?5000:8)+1;for(int i=0;i<L;i++)s+=(r()%2?'a':'A')+r()%26;int K=r()%2+1;for(int i=0;i<K;i++)s+=sep[r()%sep.size()];}
s.resize(n);if(s[0]==' ')s[0]='x';if(s.back()==' ')s.back()='.';puts(s.c_str());}
