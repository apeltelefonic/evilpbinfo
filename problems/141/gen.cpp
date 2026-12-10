#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*31);
if(t==1){puts("6\n5 1 1 3 3 2");return 0;}
if(t==2){puts("5\n7 3 7 3 7");return 0;}
if(t==3){puts("3\n3 2 1");return 0;}
int n=t<6?20:1000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==4)x=r()%2;else if(t==5)x=r()%3;else if(t==9)x=1000000000-(long long)(r()%3);else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
