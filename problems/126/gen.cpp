#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*7);
if(t==1){puts("4\n99 100 666 1000");return 0;}
int n=t<4?12:1000;printf("%d\n",n);
int b[]={99,100,101,499,500,501,999,1000,1001,-1000000000,1000000000,0};
for(int i=0;i<n;i++){long long x;if(t<4)x=b[i];else if(t<7)x=(long long)(r()%1200)-100;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
