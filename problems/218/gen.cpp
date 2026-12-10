#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*443);
if(t==1){puts("3 5\n1 2 5");return 0;}
if(t==2){puts("2 7\n2 4");return 0;}
if(t==3){puts("1 30\n1");return 0;}
if(t==4){puts("5 30\n1 2 3 4 5");return 0;}
if(t==5){puts("4 30\n2 3 5 7");return 0;}
int n=r()%5+1,S=r()%30+1;if(t>=8)S=30;set<int>s;while((int)s.size()<n)s.insert(r()%(t==10?30:10)+1);vector<int>a(s.begin(),s.end());shuffle(a.begin(),a.end(),r);
printf("%d %d\n",n,S);for(int x:a)printf("%d ",x);puts("");}
