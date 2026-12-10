#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*883);
if(t==1){puts("3\n2 2\n3 3\n1 1000000");return 0;}
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){int n=t==2?i%10+1:t==4?1000000:(int)(r()%(t==3?20:1000000))+1,m=t==2?i/10+1:t==4?1000000:(int)(r()%(t==3?20:1000000))+1;printf("%d %d\n",n,m);}}
