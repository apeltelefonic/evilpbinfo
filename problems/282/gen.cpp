#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*859);
if(t==1){puts("3\n4 10 100");return 0;}
int q=t<4?50:1000;printf("%d\n",q);
for(int i=0;i<q;i++){int n;if(t==2)n=4+2*i;else if(t==4)n=1000000;else if(t==5)n=1000000-2*i;else n=2*(int)(r()%(t==3?50:499999))+4;printf("%d ",n);}puts("");}
