#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*887);
if(t==1){puts("3\n1 3 5");return 0;}
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++)printf("%d ",t==2?i+1:t==4?1000000:(int)(r()%(t==3?30:1000000))+1);puts("");}
