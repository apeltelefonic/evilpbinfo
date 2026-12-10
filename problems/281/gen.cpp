#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*857);
if(t==1){puts("3\n1 10 13");return 0;}
int q=t<4?50:500000;printf("%d\n",q);
for(int i=0;i<q;i++){int x;if(t==2)x=i+1;else if(t==4)x=1000000;else if(t==5)x=999983;else x=r()%(t==3?100:1000000)+1;printf("%d ",x);}puts("");}
