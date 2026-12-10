#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*653);
if(t==1){puts("5\n3 1 4 2 2");return 0;}
if(t==2){puts("1\n1000");return 0;}
if(t==3){puts("3\n0 0 0");return 0;}
int n=t<5?10:100;printf("%d\n",n);
for(int i=0;i<n;i++){int x=t==5?1000:t==6?(i==0?1:2*(int)(r()%500)):t==7?(1<<(i%10)):t==8?(int)(r()%10):(int)(r()%1001);printf("%d ",x);}puts("");}
