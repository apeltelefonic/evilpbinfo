#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*233);
if(t==1){puts("3 4\n1 0 2 0\n0 0 0 5\n7 0 8 9");return 0;}
if(t==2){puts("2 2\n1 2\n3 4");return 0;}
if(t==3){puts("3 1\n0\n0\n0");return 0;}
int n=t<6?8:1000,m=t<6?8:1000;printf("%d %d\n",n,m);int p=r()%3+2;
for(int i=0;i<n;i++){for(int j=0;j<m;j++){int x=r()%p?(int)(r()%2000001)-1000000:0;if(t==9&&i==n-1)x=0;printf("%d ",x);}puts("");}}
