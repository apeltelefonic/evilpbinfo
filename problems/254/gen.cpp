#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*661);
if(t==1){puts("3 3\n...\n.#.\n...");return 0;}
if(t==2){puts("1 1\n.");return 0;}
if(t==3){puts("2 2\n.#\n#.");return 0;}
int n=t<5?6:1000,m=t<5?7:1000;if(t==6)n=1;int p=t==5?0:t==7?3:t==8?20:t==9?100:10;
printf("%d %d\n",n,m);for(int i=0;i<n;i++){string s(m,'.');for(auto&ch:s)if(p&&r()%p==0)ch='#';if(i==0)s[0]='.';if(i==n-1)s[m-1]='.';puts(s.c_str());}}
