#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*863);
if(t==1){puts("3\n5 2\n10 3\n7 0");return 0;}
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){int n=t==2?i:t==4?1000000:(int)(r()%(t==3?100:1000001)),k=t==4?(int)(r()%1000001):(int)(r()%(n+1));if(t==5)k=n/2;printf("%d %d\n",n,k);}}
