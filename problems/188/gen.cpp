#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*277);
if(t==1){puts("3 3\n1 2 1\n2 5 2\n1 2 1");return 0;}
if(t==2){puts("1 1\n-1000000000");return 0;}
if(t==3){puts("2 2\n4 4\n4 4");return 0;}
int n=t<6?7:1000,m=t<6?8:1000;if(t==4)n=1;printf("%d %d\n",n,m);
for(int i=0;i<n;i++){for(int j=0;j<m;j++)printf("%d ",t==7?(i+j)%2:t==8?(int)(r()%3):(int)(r()%2000000001)-1000000000);puts("");}}
